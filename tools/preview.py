#!/usr/bin/env python3
"""Draw a sheet to PNG, so you can look at it before you call it finished.

    python tools/preview.py treasure-island
    python tools/preview.py treasure-island --crop 500,300,420,288
    python tools/preview.py --spec my-map.json
    python tools/preview.py dune-genealogy --reader --select node=paul_atreides

The first form draws the whole sheet. --crop enlarges one part of that same
drawing. --reader opens the sheet in the real reader at the size of a desk
and of a phone, as it first appears and with each --select applied.

A selection is whatever the reader takes after the question mark in an
address: node=ID on a family tree, event=ID on a timeline, item=ID on a
diagram, visit=ID on a journey with scenes. journey=NAME follows any other
journey by its traveller.

Pictures go to .scratch/preview unless --out says otherwise.
"""

import argparse
import functools
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parent.parent
views = {
    "desktop": {"viewport": {"width": 1360, "height": 900}},
    "phone": {"viewport": {"width": 390, "height": 844}, "device_scale_factor": 2, "is_mobile": True, "has_touch": True},
}

# The whole sheet in one style, with a few selections worth trying.
draw = """
const { library } = require("./tools/data");
const { plateStyle } = require("./tools/build");
const map = require("./atlas/cartography");
const { ids, spec, allStyles, style: wanted } = JSON.parse(process.argv[1]);
const { worlds, shared } = library({ ids, spec, vectorOnly: true });
const out = worlds.map(w => {
  const names = Object.keys(w.styles);
  const style = wanted ? names.find(n => [n, w.styles[n].label.toLowerCase()].includes(wanted.toLowerCase()))
    : plateStyle(w);
  if (!style) throw Error(`No style ${wanted} on ${w.id}. Choose from ${names.join(", ")}`);
  const plates = (allStyles ? names : [style]).map(key => [key, map.plate({ ...w, assets: shared }, key)]);
  const plate = plates.find(([key]) => key === style)[1];
  const routes = w.books.flatMap(b => b.routes);
  const g = w.geography;
  const picks = (g.nodes || []).map(n => "node=" + n.id).concat(
    (g.events || []).map(e => "event=" + e.id),
    routes.flatMap(r => r.visits || []).map(v => "visit=" + v.id),
    ["genealogy", "timeline", "diagram"].includes(g.chart) ? [] : routes.map(r => "journey=" + r.name),
    plate.geom.hits?.map(h => "item=" + h.id) || []);
  return { id: w.id, title: w.title, style, picks: [...new Set(picks)], drawings: plates.map(([style, plate]) => ({ style, svg:
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 960"><style>${shared.font}</style>${plate.ground}${plate.labels}</svg>` })) };
});
process.stdout.write(JSON.stringify(out));
"""

# The reader's address covers everything but a journey without scenes.
select = "pick => _MR.openReading('#' + _MR.data.id + '?' + pick)"
follow = """name => {
  for (const book of _MR.data.books) for (const route of book.routes) {
    if (route.name !== name) continue;
    _MR.selectVisit({ book, route, index: 0 });
    return true;
  }
  return false;
}"""


def node(*args):
    done = subprocess.run(["node", *args], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, encoding="utf8")
    if done.returncode:
        error = re.search(r"^(?:\w*Error: )(.+)", done.stderr, re.M)
        sys.exit((error[1] if error else done.stderr).strip())
    return done.stdout


def unknown(sheet, picks):
    """Selections of a kind the sheet lists, but that name nothing on it."""
    out = []
    for pick in picks:
        key, _, value = pick.partition("=")
        if pick in sheet["picks"] or not any(p.startswith(key + "=") for p in sheet["picks"]):
            continue
        like = [p for p in sheet["picks"] if p.startswith(key + "=") and value.lower() in p.lower()]
        out.append(f"nothing on {sheet['id']} answers to {pick}. Try "
                   + ", ".join(like[:6] or [p for p in sheet["picks"] if p.startswith(key + "=")][:6]))
    return out


def crop_box(value):
    try:
        x, y, w, h = (float(v) for v in value.split(","))
    except ValueError:
        raise argparse.ArgumentTypeError("use x,y,width,height in grid units, such as 500,300,420,288")
    if w < 1 or h < 1 or x >= 1400 or y >= 960 or x + w <= 0 or y + h <= 0:
        raise argparse.ArgumentTypeError("the crop lies outside the 1400 by 960 grid")
    return x, y, w, h


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def watch(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    return errors


def report(path, errors):
    print(path)
    for error in dict.fromkeys(errors):
        print("  console error:", error[:400])
    return bool(errors)


def whole_sheet(browser, drawing, args, name):
    x, y, w, h = args.crop or (0, 0, 1400, 960)
    svg = drawing["svg"].replace('viewBox="0 0 1400 960"', f'viewBox="{x:g} {y:g} {w:g} {h:g}"', 1)
    page = browser.new_page(viewport={"width": args.width, "height": max(1, round(args.width * h / w))})
    errors = watch(page)
    page.set_content("<style>body{margin:0}svg{display:block;width:100vw;height:100vh;"
                     "font-family:Cartographer,Georgia,serif}</style>" + svg, timeout=120000)
    page.evaluate("document.fonts.ready")
    if args.crop:
        name += "-crop-" + "-".join(f"{v:g}" for v in args.crop)
    path = args.out / (name + ".png")
    page.screenshot(path=path, timeout=120000)
    page.close()
    return report(path, errors)


def proof_name(sheet, drawing, args):
    return sheet["id"] + ("-" + drawing["style"] if args.style or args.all_styles else "")


def check_layer_return(page, pick, errors):
    # A layer opens buttons and a note. It has no visit card. Go to the
    # unmarked sheet by address so this is a real history traversal even
    # when selecting a second subject would keep the current layers.
    check = """([hash, pick]) => {
        if (location.hash !== hash || document.querySelector("#overlayBar")?.hidden !== false) return false;
        const params = new URLSearchParams(pick);
        const setId = params.get("set");
        const sheet = _MR.data, layers = sheet.geography.overlays;
        const set = sheet.geography.sets?.find(s => s.id === setId);
        if (setId && !set || !layers?.length) return false;
        const raw = params.get("overlays") || params.get("ov");
        const wanted = set?.layer_ids ?? (raw ? (raw === "none" ? [] : raw.split(",")) :
            layers.filter(l => l.defaultOn !== false).map(l => l.id));
        const pressed = key => Array.from(document.querySelectorAll('#overlayBar [aria-pressed=true]'))
            .map(el => el.dataset[key]).filter(Boolean);
        const active = pressed("overlayId");
        return (_MR.activeLayerSet()?.id ?? null) === setId && pressed("setId").join() === (setId || "") &&
            active.length === wanted.length && wanted.every(id => active.includes(id)) &&
            layers.every(l => _MR.activeOverlaysFor(sheet)[l.id] === wanted.includes(l.id));
    }"""
    original, base = page.evaluate("() => [location.hash, '#' + _MR.data.id]")
    if original == base or not page.evaluate(check, [original, pick]):
        errors.append(f"could not select {pick} by address")
        return
    from playwright.sync_api import TimeoutError as PlaywrightTimeout
    try:
        page.evaluate("base => location.hash = base", base)
        page.wait_for_function(check, arg=[base, ""], timeout=5000)
        page.go_back(timeout=15000)
        page.wait_for_function(check, arg=[original, pick], timeout=5000)
    except PlaywrightTimeout:
        errors.append(f"could not leave and restore {pick} with Back")


def check_return(page, pick, errors):
    if pick.startswith(("set=", "overlays=", "ov=")):
        return check_layer_return(page, pick, errors)
    if pick.startswith("journey="):
        # Only a scene, unlike a plain route, has an address in history.
        return
    if pick.startswith("preset="):
        panel, label = "#dynamicPanel", '.dyn-preset-btn[aria-pressed="true"] strong'
    elif pick.startswith("visit="):
        panel, label = "#dock", "#place"
    else:
        panel, label = "#callout", "#visitName"
    previous = page.evaluate("""([panel, label]) => [
        location.hash, document.querySelector(label)?.textContent || "", panel, label
    ]""", [panel, label])
    if not page.evaluate("() => _MR.openReading('#' + _MR.data.id)"):
        errors.append(f"could not leave {pick}")
        return
    page.go_back(timeout=15000)
    restored = page.evaluate("""async ([hash, title, panel, label]) => {
        for (let i = 0; i < 100; i++) {
          const el = document.querySelector(label);
          if (location.hash === hash && !document.querySelector(panel).hidden && title &&
              el && el.textContent === title) return true;
          await new Promise(resolve => setTimeout(resolve, 40));
        }
        return false;
    }""", previous)
    if not restored:
        errors.append(f"Back did not restore {pick}")


def reader(browser, sheet, args):
    failed = False
    with TemporaryDirectory(dir=args.out, prefix="site.") as site:
        source = ["--spec", str(args.spec)] if args.spec else []
        node("tools/build.js", "--site", site, "--vector-only", "--collection", sheet["title"], *source)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=site))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        for view, context in views.items():
            for pick in [None, *args.select]:
                key, _, value = (pick or "").partition("=")
                open_page = browser.new_context(**context, service_workers="block")
                page = open_page.new_page()
                errors = watch(page)
                page.goto(f"http://127.0.0.1:{server.server_port}/index.html#{sheet['id']}", timeout=120000)
                page.wait_for_selector("main:not([hidden])", timeout=120000)
                page.evaluate("document.fonts.ready")
                if pick and not page.evaluate(follow if key == "journey" else select, value if key == "journey" else pick):
                    errors.append(f"the reader would not open {pick}")
                suffix = "-" + re.sub(r"[^\w]+", "-", pick).strip("-") if pick else ""
                for drawing in sheet["drawings"]:
                    if args.style or args.all_styles:
                        page.dispatch_event(f'#styles [data-id="{drawing["style"]}"]', "click")
                    page.wait_for_timeout(args.wait)
                    name = proof_name(sheet, drawing, args)
                    path = args.out / f"{name}-{view}{suffix}.png"
                    page.screenshot(path=path, timeout=120000)
                    if args.check_back and pick and drawing == sheet["drawings"][-1] and not errors:
                        check_return(page, pick, errors)
                    failed |= report(path, errors)
                open_page.close()
        server.shutdown()
        server.server_close()
    return failed


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("ids", nargs="*", metavar="sheet", help="sheet IDs, such as treasure-island")
    parser.add_argument("--spec", type=Path, metavar="FILE", help="draw a map of your own instead of the library's")
    parser.add_argument("--width", type=int, default=1400, help="width of the picture in pixels (default 1400)")
    parser.add_argument("--crop", type=crop_box, metavar="X,Y,W,H", help="enlarge this part of the 1400 by 960 grid")
    styles = parser.add_mutually_exclusive_group()
    styles.add_argument("--all-styles", action="store_true", help="draw each available style of the sheet")
    parser.add_argument("--check-back", action="store_true", help="check browser Back for each addressed selection")
    styles.add_argument("--style", metavar="NAME", help="such as parchment, relief, ink, Folio or Obsidian")
    parser.add_argument("--reader", action="store_true", help="also open the sheet in the reader, at desk and phone size")
    parser.add_argument("--select", action="append", default=[], metavar="KEY=VALUE",
                        help="what to select in the reader (repeat for several)")
    parser.add_argument("--wait", type=int, default=2500, metavar="MS", help="time for the reader to settle (default 2500)")
    parser.add_argument("--out", type=Path, default=root / ".scratch/preview", metavar="DIR")
    args = parser.parse_args()
    if not args.ids and not args.spec:
        parser.error("name a sheet, or give --spec FILE")
    if args.check_back and not args.select:
        parser.error("--check-back needs --select")
    if args.select and not args.reader:
        parser.error("--select needs --reader")
    for pick in args.select:
        if not re.match(r"\w+=.", pick):
            parser.error(f"--select takes KEY=VALUE, such as node=paul (got {pick})")
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("preview.py needs Playwright for Python. Install it with\n"
                 "    python -m pip install -r requirements.txt\n"
                 "or run this script with a Python that has it.")
    chromium = os.environ.get("CHROMIUM") or shutil.which("chromium") or shutil.which("chromium-browser") or shutil.which("google-chrome")
    args.out = args.out.resolve()
    args.out.mkdir(parents=True, exist_ok=True)
    if args.spec:
        args.spec = args.spec.resolve()
    sheets = json.loads(node("-e", draw, json.dumps({"ids": args.ids, "style": args.style, "allStyles": args.all_styles,
                                                     **({"spec": str(args.spec)} if args.spec else {})})))
    wrong = [line for sheet in sheets for line in unknown(sheet, args.select)]
    if wrong:
        sys.exit("\n".join(wrong))
    failed = False
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=chromium)
        for sheet in sheets:
            for drawing in sheet["drawings"]:
                failed |= whole_sheet(browser, drawing, args, proof_name(sheet, drawing, args))
            if args.reader:
                failed |= reader(browser, sheet, args)
                if not args.select and sheet["picks"]:
                    print("  see a selection with --select", " or ".join(json.dumps(t, ensure_ascii=False) for t in sheet["picks"][:4]))
        browser.close()
    sys.exit(failed)


if __name__ == "__main__":
    main()
