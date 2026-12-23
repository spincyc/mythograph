#!/usr/bin/env python3
"""Capture the full visual review pack for a sheet with nothing but Chromium.

    python3 tools/shots.py coldfire
    python3 tools/shots.py coldfire --reader --select node=gerald_tarrant
    python3 tools/shots.py coldfire --only plate --styles relief --crop 700,0,350,240
    python3 tools/shots.py --spec data/coldfire/map.json --only plate

For each sheet the pack holds the plate in every style, four enlarged quarters
of the first style and, with --reader, the live reader at the size of a desk
and of a phone, at rest and with each --select applied. A pack.json beside the
pictures lists every file with its size and any page errors.

tools/preview.py does more and needs Playwright. This tool speaks to Chromium
directly, so it runs wherever tools/world.py does.
"""

import argparse
import base64
import functools
import http.server
import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "tools"))
from world import ChromiumCDP  # noqa: E402

VIEWS = {
    "desktop": {"width": 1360, "height": 900, "deviceScaleFactor": 1, "mobile": False},
    "phone": {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True},
}
QUARTERS = {
    "nw": (0, 0, 700, 480),
    "ne": (700, 0, 700, 480),
    "sw": (0, 480, 700, 480),
    "se": (700, 480, 700, 480),
}

DRAW = """
const { library } = require("./tools/data");
const { plateStyle } = require("./tools/build");
const map = require("./atlas/cartography");
const { ids, spec, styles } = JSON.parse(process.argv[1]);
const relief = !styles.length || styles.includes("relief");
const { worlds, shared } = library({ ids: ids.length ? ids : undefined, spec: spec || undefined,
  ...(relief ? { reliefTier: "web" } : { vectorOnly: true }) });
const fs = require("fs");
const out = worlds.map(w => {
  const names = Object.keys(w.styles);
  const first = plateStyle(w);
  const wanted = styles.length ? names.filter(n => styles.includes(n)) : [first, ...names.filter(n => n !== first)];
  if (!wanted.length) throw Error(`No such style on ${w.id}. Choose from ${names.join(", ")}`);
  return { id: w.id, drawings: wanted.map(style => {
    const p = map.plate({ ...w, assets: shared }, style);
    return { style, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 960"><style><![CDATA[${shared.font}]]></style>${p.ground}${p.labels}</svg>` };
  }) };
});
fs.writeSync(1, JSON.stringify(out));
"""

READY = """(async () => {
  const errors = window.__errors || [];
  for (let i = 0; i < 120; i++) {
    const m = document.querySelector('main:not([hidden])');
    if (m && m.querySelector('svg, canvas')) {
      await document.fonts.ready;
      await new Promise(r => setTimeout(r, WAIT));
      return { ok: true, hash: location.hash, title: document.title, errors };
    }
    await new Promise(r => setTimeout(r, 100));
  }
  return { ok: false, hash: location.hash, errors };
})()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def node(script, options):
    env = dict(os.environ)
    env.setdefault("PYTHON", sys.executable)
    done = subprocess.run(["node", "-e", script, json.dumps(options)], cwd=root, env=env,
                          capture_output=True, encoding="utf-8")
    if done.returncode:
        raise SystemExit(done.stderr.strip().splitlines()[-1] if done.stderr.strip() else "drawing failed")
    return json.loads(done.stdout)


class Camera:
    def __init__(self, cdp):
        self.cdp = cdp
        self.target = cdp.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        self.sid = cdp.call("Target.attachToTarget", {"targetId": self.target, "flatten": True})["sessionId"]
        for domain in ("Page", "Runtime"):
            cdp.call(domain + ".enable", session_id=self.sid)
        cdp.call("Page.addScriptToEvaluateOnNewDocument", {"source":
            "window.__errors=[];addEventListener('error',e=>__errors.push(e.message));"
            "addEventListener('unhandledrejection',e=>__errors.push(String(e.reason)));"}, self.sid)

    def size(self, view):
        self.cdp.call("Emulation.setDeviceMetricsOverride", view, self.sid)
        self.cdp.call("Emulation.setTouchEmulationEnabled", {"enabled": view["mobile"]}, self.sid)

    def visit(self, url):
        self.cdp.call("Page.navigate", {"url": url}, self.sid)
        self.cdp._wait_event("Page.loadEventFired", self.sid)

    def evaluate(self, expression):
        return self.cdp._eval(self.sid, expression)

    def shoot(self, dest):
        data = self.cdp.call("Page.captureScreenshot", {"format": "png"}, self.sid)["data"]
        dest.write_bytes(base64.b64decode(data))
        return dest

    def close(self):
        self.cdp.call("Target.closeTarget", {"targetId": self.target})


def box(value):
    try:
        x, y, w, h = (float(n) for n in value.split(","))
    except ValueError:
        raise argparse.ArgumentTypeError("write a crop as x,y,width,height")
    if w <= 0 or h <= 0 or x < 0 or y < 0 or x + w > 1400 or y + h > 960:
        raise argparse.ArgumentTypeError("a crop must sit inside the 1400 by 960 grid")
    return x, y, w, h


def plates(cdp, args, out, pack):
    sheets = node(DRAW, {"ids": args.sheets, "spec": args.spec, "styles": args.styles})
    with TemporaryDirectory(prefix="mythograph-shots.") as tmp:
        page = Path(tmp) / "plate.html"
        camera = Camera(cdp)

        def snap(svg, name, width, crop=(0, 0, 1400, 960)):
            x, y, w, h = crop
            camera.size({"width": width, "height": max(1, round(width * h / w)), "deviceScaleFactor": 1, "mobile": False})
            page.write_text("<!doctype html><meta charset=utf-8><style>html,body{margin:0;overflow:hidden}"
                            "svg{display:block;width:100vw;height:100vh;font-family:Cartographer,Georgia,serif}</style>"
                            + svg.replace('viewBox="0 0 1400 960"', f'viewBox="{x:g} {y:g} {w:g} {h:g}"', 1),
                            encoding="utf-8")
            camera.visit(page.as_uri())
            camera.evaluate("document.fonts.ready.then(() => true)")
            pack.append({"file": camera.shoot(out / name).name, "kind": "plate"})
            print(out / name)

        for sheet in sheets:
            for i, drawing in enumerate(sheet["drawings"]):
                stem = f"{sheet['id']}-{drawing['style']}"
                snap(drawing["svg"], f"{stem}.png", args.width)
                if i == 0 and not args.no_quarters:
                    for name, crop in QUARTERS.items():
                        snap(drawing["svg"], f"{stem}-{name}.png", args.width, crop)
                for crop in args.crop:
                    snap(drawing["svg"], f"{stem}-crop-{'-'.join(f'{n:g}' for n in crop)}.png", args.width, crop)
        camera.close()


def reader(cdp, args, out, pack):
    problems = []
    with TemporaryDirectory(prefix="mythograph-shots-site.") as site:
        env = dict(os.environ)
        env.setdefault("PYTHON", sys.executable)
        subprocess.run(["node", "tools/build.js", "--site", site, *args.sheets], cwd=root, env=env,
                       check=True, stdout=subprocess.DEVNULL)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=site))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/index.html"
        try:
            for sheet in args.sheets:
                for view, metrics in VIEWS.items():
                    for pick in [None, *args.select]:
                        camera = Camera(cdp)
                        camera.size(metrics)
                        camera.visit(f"{base}#{sheet}" + (f"?{pick}" if pick else ""))
                        state = camera.evaluate(READY.replace("WAIT", str(args.wait))) or {"ok": False}
                        tail = "" if pick is None else "-" + "".join(c if c.isalnum() else "-" for c in pick)[:60]
                        dest = camera.shoot(out / f"{sheet}-reader-{view}{tail}.png")
                        camera.close()
                        pack.append({"file": dest.name, "kind": "reader", **state})
                        print(dest)
                        if not state.get("ok") or state.get("errors"):
                            problems.append(f"{dest.name}: {state}")
        finally:
            server.shutdown()
            server.server_close()
    return problems


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sheets", nargs="*", metavar="sheet", help="sheet IDs, such as treasure-island")
    ap.add_argument("--spec", help="draw a map.json of your own (plates only)")
    ap.add_argument("--styles", default="", help="comma-separated: parchment, relief, ink (default all)")
    ap.add_argument("--only", choices=("plate", "reader"), help="capture one half of the pack")
    ap.add_argument("--reader", action="store_true", help="also open each sheet in the live reader")
    ap.add_argument("--select", action="append", default=[], metavar="KEY=VALUE", help="reader selection (repeat)")
    ap.add_argument("--crop", action="append", default=[], type=box, metavar="X,Y,W,H", help="extra enlargement (repeat)")
    ap.add_argument("--no-quarters", action="store_true", help="skip the four enlarged quarters")
    ap.add_argument("--width", type=int, default=1400)
    ap.add_argument("--wait", type=int, default=700, help="milliseconds for the reader to settle")
    ap.add_argument("--out", help="default .scratch/shots/<sheet>")
    args = ap.parse_args()
    args.styles = [s.strip() for s in args.styles.split(",") if s.strip()]
    if bool(args.sheets) == bool(args.spec):
        ap.error("name at least one sheet, or give --spec")
    if args.spec and (args.reader or args.only == "reader"):
        ap.error("the reader needs a registered sheet ID")
    name = args.sheets[0] if args.sheets else Path(args.spec).resolve().parent.name
    out = Path(args.out) if args.out else root / ".scratch" / "shots" / name
    out.mkdir(parents=True, exist_ok=True)

    pack, problems, started = [], [], time.time()
    with ChromiumCDP() as cdp:
        if args.only != "reader":
            plates(cdp, args, out, pack)
        if args.reader or args.only == "reader":
            problems = reader(cdp, args, out, pack)
    (out / "pack.json").write_text(json.dumps({"sheets": args.sheets or [args.spec], "seconds": round(time.time() - started, 1),
                                               "files": pack, "problems": problems}, indent=2) + "\n", encoding="utf-8")
    if problems:
        print("\n".join(["PAGE ERRORS", *problems]), file=sys.stderr)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
