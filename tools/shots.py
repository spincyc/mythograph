#!/usr/bin/env python3
"""Capture the full visual review pack for a sheet with nothing but Chromium.

    python3 tools/shots.py coldfire
    python3 tools/shots.py coldfire --reader --contact --select "journey=Black Sun Rising"
    python3 tools/shots.py solar-whorl --reader --select "with=solar-cycle-timeline"
    python3 tools/shots.py coldfire --only plate --styles relief --crop 700,0,350,240
    python3 tools/shots.py coldfire --only plate --no-quarters --close 700,480,2.5 --close 700,480,6
    python3 tools/shots.py --spec data/coldfire/map.json --only plate

For each sheet the pack holds the plate and its four enlarged quarters
in every style and, with --reader, the live reader at the size of a desk
and of a phone, at rest and with each --select applied. --contact adds one
picture that shows the whole pack. A pack.json beside the pictures lists every
file with its size, and every problem.

A crop and a quarter enlarge the plate as it is at rest. --close draws it again as it is
at that zoom, with everything that appears only there, and X,Y in the middle.

A selection is node=ID, event=ID, item=ID, visit=ID, place=ID, set=ID, journey=NAME
or another key of the reader's address. A tour opens at its first stop, journey=NAME#4
at its fourth, and journey=NAME#4-9 makes six pictures. A name opens the first matching
tour. For a later volume use its full visit ID, as in visit=ns5-sev/blue-chalcedony-obelisk.
The tool fails when the reader does not
open it, when the traveller is not on the road, or when nothing on the page
changes. It then prints the selections that come nearest.

Two packs are made at a time on one machine, at low priority, and the others wait
for their turn: ten browsers at once are slower than ten in a row. MYTHOGRAPH_BROWSERS
sets another number. A small pack, of eight pictures at most, has a turn kept for it.

tools/preview.py does more and needs Playwright. This tool speaks to Chromium
directly, so it runs wherever tools/world.py does.
"""

import argparse
import base64
import contextlib
import difflib
import fcntl
import functools
import http.server
import itertools
import json
import os
import re
import select
import subprocess
import sys
import threading
import time
from collections import deque
from pathlib import Path
from tempfile import TemporaryDirectory, gettempdir
from urllib.parse import parse_qs

from PIL import Image, ImageChops, ImageDraw, ImageFont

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
const journeys = require("./atlas/journeys");
const { ids, spec, styles, close, zooms } = JSON.parse(process.argv[1]);
const relief = !styles.length || styles.includes("relief");
const { worlds, shared } = library({ ids: ids.length ? ids : undefined, spec: spec || undefined,
  ...(relief ? { reliefTier: "web" } : { vectorOnly: true }) });
const fs = require("fs");
const out = worlds.map(w => {
  const names = Object.keys(w.styles);
  const first = plateStyle(w);
  const wanted = styles.length ? names.filter(n => styles.includes(n)) : [first, ...names.filter(n => n !== first)];
  const unknown = styles.filter(n => !names.includes(n));
  if (unknown.length || !wanted.length) throw Error(`Unknown style ${unknown.join(", ")} on ${w.id}. Choose from ${names.join(", ")}`);
  return { id: w.id, drawings: wanted.map(style => {
    const p = map.plate({ ...w, assets: shared }, style);
    return { style, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 960"><style><![CDATA[${shared.font}]]></style>${p.ground}${p.labels}</svg>`,
      close: close.map((box, i) => journeys.sheet({ ...w, assets: shared }, p, box, w.id, [], 1400, undefined, { preserveCrop: true, zoomRatio: zooms[i] })) };
  }) };
});
fs.writeSync(1, JSON.stringify(out));
"""

# The page asks for a face only once it draws with it, and ready does not wait
# for what nobody asked for. So ask for both, and say whether they came.
FONTS = """(async () => {
  await Promise.all(['italic 600 12px Cartographer', '700 12px Cartographer'].map(f => document.fonts.load(f)));
  await document.fonts.ready;
  return [...document.fonts].every(f => f.status === 'loaded');
})()"""

READY = """(async () => {
  const errors = window.__errors || [];
  for (let i = 0; i < 120; i++) {
    const m = document.querySelector('main:not([hidden])');
    if (m && m.querySelector('svg, canvas')) {
      if (!await FONTS) errors.push('a font did not load');
      await new Promise(r => setTimeout(r, WAIT));
      return { ok: true, hash: location.hash, title: document.title, errors };
    }
    await new Promise(r => setTimeout(r, 100));
  }
  return { ok: false, hash: location.hash, errors };
})()""".replace("FONTS", FONTS)

# Every address the sheet has, with the name a person would type.
PICKS = """(() => {
  const w = _MR.data, g = w.geography, routes = w.books.flatMap(b => b.routes), out = [];
  const add = (key, id, name) => id && out.push([key + '=' + id, name || id]);
  for (const set of g.sets || []) add('set', set.id, set.label);
  for (const n of g.nodes || []) add('node', n.id, n.name);
  for (const e of g.events || []) add('event', e.id, e.name);
  if (g.chart === 'diagram') for (const [id, h] of _MR.diagramHits(w)) add('item', id, h.label || h.name);
  for (const r of routes) add('journey', r.name);
  for (const r of routes) for (const v of r.visits || []) add('visit', v.id, v.label);
  for (const p of w.places ? _MR.drawnPlaces(w.places) : []) add('place', _MR.placeId(w, p) || p, p);
  return out;
})()"""

# A journey has no address of its own, so it is started as the reader's own list starts it.
SELECT = """(async pick => {
  if (!pick.startsWith('journey=')) {
    const opened = await _MR.openReading('#' + _MR.data.id + '?' + pick) === true;
    const partner = new URLSearchParams(pick).get('with');
    return partner ? { opened, partner: _MR.splitActive ? _MR.splitSheetId : null } : { opened };
  }
  const [, name, stop = 1] = pick.match(/^journey=(.*?)(?:#(\\d+))?$/);
  for (const book of _MR.data.books) for (const route of book.routes) {
    if (route.name !== name) continue;
    if (stop > route.stops.length) return { opened: false, last: route.stops.length };
    _MR.selectVisit({ book, route, index: stop - 1 });
    const on = _MR.routes[_MR.activeRoute], mark = _MR.selectedDiagHit;
    return { opened: true, traveller: on && _MR.current >= 0 ? on.name : mark ? name : null };
  }
  return { opened: false };
})(PICK)"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextlib.contextmanager
def turn(most=None, say=5, small=False):
    """Wait until fewer than `most` packs are being made on this machine. A turn ends with its process, even a killed one.

    One turn more is kept for small packs, so that a maker who wants one plate does not wait for a judge who wants eighty pictures.
    """
    most = max(1, most or int(os.environ.get("MYTHOGRAPH_BROWSERS") or 2)) + bool(small)
    began, told = time.time(), False
    slots = [open(Path(gettempdir()) / f"mythograph-shots-{os.getuid()}-{i}.lock", "w") for i in range(most)]
    try:
        while True:
            for slot in slots:
                try:
                    fcntl.flock(slot, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    continue
                yield round(time.time() - began, 1)
                return
            if not told and time.time() - began > say:
                told = True
                print("waiting for a turn: other packs are being made", file=sys.stderr, flush=True)
            time.sleep(0.2)
    finally:
        for slot in slots:
            slot.close()


def node(script, options):
    env = dict(os.environ)
    env.setdefault("PYTHON", sys.executable)
    done = subprocess.run(["node", "-e", script, json.dumps(options)], cwd=root, env=env,
                          capture_output=True, encoding="utf-8")
    if done.returncode:
        lines = done.stderr.strip().splitlines()
        # Node ends a stack trace with its version, far below the actual error.
        message = next((s for s in lines if re.match(r"^\w*Error( \[.*?\])?:", s)), None)
        raise SystemExit(message or (lines[-1] if lines else "drawing failed"))
    return json.loads(done.stdout)


class Browser(ChromiumCDP):
    """Chromium that is not waited for without end: a tab that was killed never answers."""
    patience = 90

    def _recv(self):
        if b"\0" not in self._buf and not select.select([self._p_read], [], [], self.patience)[0]:
            raise TimeoutError(f"Chromium has said nothing for {self.patience} seconds. Is the machine short of memory?")
        return super()._recv()


class Camera:
    """One tab. Each step is a generator of protocol calls, so that several tabs can take turns."""

    def __init__(self, cdp):
        self.cdp = cdp
        self.target = cdp.call("Target.createTarget", {"url": "about:blank", "newWindow": True})["targetId"]
        self.sid = cdp.call("Target.attachToTarget", {"targetId": self.target, "flatten": True})["sessionId"]
        self.loaded = False
        for domain in ("Page", "Runtime"):
            cdp.call(domain + ".enable", session_id=self.sid)
        # A page behind another draws no frames, so each has its own window and believes somebody looks at it.
        cdp.call("Emulation.setFocusEmulationEnabled", {"enabled": True}, self.sid)
        cdp.call("Page.addScriptToEvaluateOnNewDocument", {"source":
            "window.__errors=[];addEventListener('error',e=>__errors.push(e.message));"
            "addEventListener('unhandledrejection',e=>__errors.push(String(e.reason)));"}, self.sid)

    def sizing(self, view):
        yield "Emulation.setDeviceMetricsOverride", view
        yield "Emulation.setTouchEmulationEnabled", {"enabled": view["mobile"]}

    def visiting(self, url):
        self.loaded = False
        yield "Page.navigate", {"url": url}
        yield None

    def evaluating(self, expression):
        done = yield "Runtime.evaluate", {"expression": expression, "awaitPromise": True, "returnByValue": True}
        if "exceptionDetails" in done:
            thrown = done["exceptionDetails"]
            raise RuntimeError(thrown.get("exception", {}).get("description") or thrown["text"])
        return done["result"].get("value")

    def shooting(self, dest):
        data = (yield "Page.captureScreenshot", {"format": "png"})["data"]
        dest.write_bytes(base64.b64decode(data))
        return dest

    # The same steps one at a time, for a script that drives the reader itself.
    def _now(self, steps):
        return together([self], [lambda camera: steps])[0]

    def size(self, view):
        self._now(self.sizing(view))

    def visit(self, url):
        self._now(self.visiting(url))

    def evaluate(self, expression):
        return self._now(self.evaluating(expression))

    def shoot(self, dest):
        return self._now(self.shooting(dest))

    def close(self):
        self.cdp.call("Target.closeTarget", {"targetId": self.target})


def together(cameras, jobs):
    """Run the jobs, one per free tab, and give back what each returns, in order.

    A job takes a camera and yields protocol calls, or None to wait for the page to load.
    """
    cdp = cameras[0].cdp
    results, todo = [None] * len(jobs), deque(enumerate(jobs))
    free, busy, asked = list(cameras), {}, {}

    def ask(camera, method, params, tries=3):
        number, cdp._next_id = cdp._next_id, cdp._next_id + 1
        asked[number] = camera, method, params, tries
        cdp._send({"id": number, "method": method, "params": params, "sessionId": camera.sid})

    def step(camera, answer):
        index, steps = busy[camera.sid]
        try:
            wish = steps.send(answer)
            while wish is None and camera.loaded:
                wish = steps.send(None)
        except StopIteration as end:
            results[index] = end.value
            del busy[camera.sid]
            free.append(camera)
            return
        if wish is not None:
            ask(camera, *wish)

    by_sid = {camera.sid: camera for camera in cameras}
    while todo or busy:
        while todo and free:
            camera = free.pop(0)
            index, job = todo.popleft()
            busy[camera.sid] = index, job(camera)
            step(camera, None)
        if not busy:
            continue
        message = cdp._recv()
        if message.get("id") in asked:
            camera, method, params, tries = asked.pop(message["id"])
            if "error" not in message:
                step(camera, message.get("result", {}))
            elif tries > 1 and method == "Page.captureScreenshot":
                # A machine short of memory refuses a picture and gives it a moment later.
                time.sleep(1)
                ask(camera, method, params, tries - 1)
            else:
                raise SystemExit(f"Chromium refused {method}: {message['error'].get('message')}")
        elif message.get("method") == "Page.loadEventFired" and message.get("sessionId") in by_sid:
            camera = by_sid[message["sessionId"]]
            camera.loaded = True
            if camera.sid in busy and all(camera is not a[0] for a in asked.values()):
                step(camera, None)
    return results


def look(value):
    try:
        x, y, zoom = (float(n) for n in value.split(","))
    except ValueError:
        raise argparse.ArgumentTypeError("write a closer look as x,y,zoom")
    if not (0 <= x <= 1400 and 0 <= y <= 960 and 1 < zoom <= 44):
        raise argparse.ArgumentTypeError("a closer look needs a point of the 1400 by 960 grid and a zoom over 1, up to 44")
    return x, y, zoom


def closer(x, y, zoom):
    """The part of the plate that fills the window at this zoom, kept inside the frame."""
    w, h = 1400 / zoom, 960 / zoom
    return [round(min(max(x - w / 2, 0), 1400 - w), 3), round(min(max(y - h / 2, 0), 960 - h), 3), round(w, 3), round(h, 3)]


def box(value):
    try:
        x, y, w, h = (float(n) for n in value.split(","))
    except ValueError:
        raise argparse.ArgumentTypeError("write a crop as x,y,width,height")
    if w <= 0 or h <= 0 or x < 0 or y < 0 or x + w > 1400 or y + h > 960:
        raise argparse.ArgumentTypeError("a crop must sit inside the 1400 by 960 grid")
    return x, y, w, h


def plates(cameras, args, out):
    boxes = [closer(*view) for view in args.close]
    sheets = node(DRAW, {"ids": args.sheets, "spec": args.spec, "styles": args.styles, "close": boxes, "zooms": [view[2] for view in args.close]})
    with TemporaryDirectory(prefix="mythograph-shots.") as tmp:
        def shoot(svg, stem, crops, zoom=None):
            page = Path(tmp) / f"{stem}{crops[0][0]}.html"
            page.write_text("<!doctype html><meta charset=utf-8><style>html,body{margin:0;overflow:hidden}"
                            "svg{display:block;width:100vw;height:100vh;font-family:Cartographer,Georgia,serif}</style>"
                            + svg, encoding="utf-8")

            def steps(camera):
                shots = []
                yield from camera.visiting(page.as_uri())
                fonts = yield from camera.evaluating(FONTS)
                for tail, (x, y, w, h) in crops:
                    yield from camera.sizing({"width": args.width, "height": max(1, round(args.width * h / w)),
                                              "deviceScaleFactor": 1, "mobile": False})
                    yield from camera.evaluating(f"document.querySelector('svg').setAttribute('viewBox', '{x:g} {y:g} {w:g} {h:g}')")
                    dest = yield from camera.shooting(out / f"{stem}{tail}.png")
                    # The box says that this is a piece, so that nobody measures it as if it were the plate.
                    shots.append({"file": dest.name, "kind": "plate", **({"box": [x, y, w, h]} if zoom or tail.startswith("-crop-") else {}), **({"zoom": zoom} if zoom else {}), **({} if fonts else {"problem": "a font did not load"})})
                return shots
            return steps

        jobs = []
        for sheet in sheets:
            for drawing in sheet["drawings"]:
                quarters = () if args.no_quarters else QUARTERS.items()
                stem = f"{sheet['id']}-{drawing['style']}"
                jobs.append(shoot(drawing["svg"], stem, [
                    ("", (0, 0, 1400, 960)), *((f"-{name}", crop) for name, crop in quarters),
                    *((f"-crop-{'-'.join(f'{n:g}' for n in crop)}", crop) for crop in args.crop)]))
                for (x, y, zoom), crop, svg in zip(args.close, boxes, drawing["close"]):
                    jobs.append(shoot(svg, stem, [(f"-close-{x:g}-{y:g}-{zoom:g}", crop)], zoom))
        return [shot for shots in together(cameras, jobs) for shot in shots]


def near(pick, picks, most=6):
    """The selections of a sheet that look most like the one asked for."""
    key, _, value = pick.partition("=")
    value = value.casefold()

    def score(entry):
        own_key, _, own = entry[0].partition("=")
        words = [own.casefold(), entry[1].casefold()]
        best = max(difflib.SequenceMatcher(None, value, word).ratio() for word in words)
        return best + (0.5 if any(len(value) > 2 and value in word for word in words) else 0) + (0.1 if own_key == key else 0)
    ranked = sorted({tuple(p) for p in picks}, key=lambda entry: (-score(entry), entry))
    return [address for address, _ in ranked if score((address, _)) > 0.5][:most]


def alike(a, b):
    """Whether two pictures show the same page. A few stray pixels are not a change."""
    one, two = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if one.size != two.size:
        return False
    changed = ImageChops.difference(one, two).convert("L").histogram()
    return sum(changed[17:]) < 60


def companion(pick):
    """The requested split pane, including selections like event=ID&with=MAP."""
    return None if pick.startswith("journey=") else parse_qs(pick).get("with", [None])[0]


def judge(shot, rest, out):
    """What is wrong with one picture of the reader, or None."""
    pick = shot.get("select")
    if not shot["ok"]:
        return "the reader did not open the sheet"
    if shot["errors"]:
        return "page errors: " + "; ".join(shot["errors"])
    if not pick:
        return None
    if not shot["opened"]:
        return f"{pick}: the tour ends with stop {shot['last']}" if shot.get("last") else f"the sheet has no {pick}"
    if (partner := companion(pick)) and shot.get("partner") != partner:
        return f"{pick}: expected {partner} in the other pane, got {shot.get('partner') or 'no pane'}"
    if pick.startswith("journey=") and not shot["traveller"]:
        return f"{pick} opened, and no traveller is on the road"
    if alike(out / shot["file"], out / rest["file"]):
        return f"{pick} changed nothing on the page"
    return None


def stops(pick):
    """journey=NAME#1,4-6 is four selections, one for each stop."""
    some = re.fullmatch(r"(journey=.*#)([\d,-]+)", pick)
    runs = [run.partition("-") for run in some[2].split(",") if run] if some else []
    if not all(a.isdigit() and (b.isdigit() or not dash) for a, dash, b in runs):
        return [pick]
    return [f"{some[1]}{n}" for a, _, b in runs for n in range(int(a), int(b or a) + 1)] or [pick]


def pages(picks):
    """The selections by page: the stops of one tour together, and everything else alone."""
    return [list(run) for _, run in itertools.groupby(picks, lambda p: p.partition("#")[0] if p.startswith("journey=") else p)]


def build_site(site, sheets):
    env = dict(os.environ)
    env.setdefault("PYTHON", sys.executable)
    return subprocess.Popen(["node", "tools/build.js", "--site", site, *sheets], cwd=root, env=env,
                            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, encoding="utf-8")


def reader(cameras, args, out, site):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_address[1]}/index.html"

    wait = READY.replace("WAIT", str(args.wait))

    def shoot(sheet, view, picks):
        """The pictures of one page. The stops of a tour share it, as they do for a reader who goes on to the next."""
        def named(pick):
            name, _, stop = (pick or "").partition("#")
            tail = "" if pick is None else "-" + "-".join(filter(None, ["".join(c if c.isalnum() else "-" for c in name)[:60], stop]))
            return f"{sheet}-reader-{view}{tail}.png"

        def steps(camera):
            yield from camera.sizing(VIEWS[view])
            # The same address with another hash would not load the page again.
            yield from camera.visiting("about:blank")
            yield from camera.visiting(f"{base}#{sheet}")
            state, shots = (yield from camera.evaluating(wait)), []
            for pick in picks:
                shot = {"file": named(pick), "kind": "reader", "view": view, "sheet": sheet, **state}
                if state["ok"] and pick is not None:
                    shot["select"] = pick
                    shot.update((yield from camera.evaluating(SELECT.replace("PICK", json.dumps(pick)))))
                    shot.update((yield from camera.evaluating(wait)))
                    if not shot["opened"]:
                        shot["near"] = near(pick, (yield from camera.evaluating(PICKS)))
                yield from camera.shooting(out / shot["file"])
                shots.append(shot)
            return shots
        return steps

    try:
        shots = [shot for page in together(cameras, [shoot(sheet, view, picks) for sheet in args.sheets for view in VIEWS
                                                     for picks in [[None], *pages(args.select)]]) for shot in page]
    finally:
        server.shutdown()
        server.server_close()
    rest = {(s["sheet"], s["view"]): s for s in shots if "select" not in s}
    for shot in shots:
        problem = judge(shot, rest[shot["sheet"], shot["view"]], out)
        if problem:
            shot["problem"] = problem
    return shots


def contact(files, dest, cell=(460, 330), across=4):
    """One picture of the whole pack, each with its file name under it."""
    rows, (w, h), line = -(-len(files) // across), cell, 22
    page = Image.new("RGB", (across * w, rows * (h + line)), "#2b2b2b")
    draw, font = ImageDraw.Draw(page), ImageFont.load_default(13)
    for i, file in enumerate(files):
        x, y = i % across * w, i // across * (h + line)
        with Image.open(file) as picture:
            small = picture.convert("RGB")
        small.thumbnail((w - 8, h - 8), Image.Resampling.LANCZOS)
        page.paste(small, (x + (w - small.width) // 2, y + 4 + (h - 8 - small.height) // 2))
        name = file.stem
        while draw.textlength(name, font=font) > w - 12:
            name = name[:-2]
        draw.text((x + 6, y + h), name, fill="#f0f0f0", font=font)
    page.save(dest)
    return dest


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sheets", nargs="*", metavar="sheet", help="sheet IDs, such as treasure-island")
    ap.add_argument("--spec", help="draw a map.json of your own (plates only)")
    ap.add_argument("--styles", default="", help="comma-separated IDs parchment, relief, ink (default all). See docs/styles.md for their names on each form.")
    ap.add_argument("--only", choices=("plate", "reader"), help="capture one half of the pack")
    ap.add_argument("--reader", action="store_true", help="also open each sheet in the live reader")
    ap.add_argument("--select", action="append", default=[], metavar="KEY=VALUE", help="reader selection, such as node=ID, visit=ID, journey=NAME or journey=NAME#4-9 (repeat)")
    ap.add_argument("--crop", action="append", default=[], type=box, metavar="X,Y,W,H", help="extra enlargement (repeat)")
    ap.add_argument("--close", action="append", default=[], type=look, metavar="X,Y,ZOOM", help="the plate as it is at this zoom, details and all (repeat)")
    ap.add_argument("--no-quarters", action="store_true", help="skip the four enlarged quarters")
    ap.add_argument("--contact", action="store_true", help="also put the whole pack on one picture, contact.png")
    ap.add_argument("--tabs", type=int, default=4, help="pages open at once (default 4)")
    ap.add_argument("--width", type=int, default=1400)
    ap.add_argument("--wait", type=int, default=700, help="milliseconds for the reader to settle")
    ap.add_argument("--out", help="default .scratch/shots/<sheet>")
    args = ap.parse_args()
    args.styles = [s.strip() for s in args.styles.split(",") if s.strip()]
    if bool(args.sheets) == bool(args.spec):
        ap.error("name at least one sheet, or give --spec")
    if args.spec and (args.reader or args.only == "reader"):
        ap.error("the reader needs a registered sheet ID")
    live = args.reader or args.only == "reader"
    if args.select and not live:
        ap.error("--select is for the reader: add --reader")
    args.select = [one for pick in args.select for one in stops(pick)]
    if any("=" not in pick for pick in args.select):
        ap.error("write a selection as KEY=VALUE")
    name = args.sheets[0] if args.sheets else Path(args.spec).resolve().parent.name
    out = Path(args.out) if args.out else root / ".scratch" / "shots" / name
    out.mkdir(parents=True, exist_ok=True)

    os.nice(10)
    pack = []
    per_style = 1 + (0 if args.no_quarters else len(QUARTERS)) + len(args.crop) + len(args.close)
    many = len(args.sheets or [1]) * ((args.only != "reader") * (len(args.styles) or 3) * per_style + live * 2 * (1 + len(args.select)))
    small = many <= 8
    with turn(small=small), TemporaryDirectory(prefix="mythograph-shots-site.") as site, Browser() as cdp:
        started = time.time()
        if live:
            partners = [p for pick in args.select if (p := companion(pick))]
            if any(not re.fullmatch(r"[a-z0-9][a-z0-9_-]*", p) for p in partners):
                ap.error("with= needs a sheet ID")
            building = build_site(site, list(dict.fromkeys(args.sheets + partners)))
        else:
            building = None
        cameras = [Camera(cdp) for _ in range(max(1, args.tabs))]
        try:
            if args.only != "reader":
                pack += plates(cameras, args, out)
            if live:
                _, wrong = building.communicate()
                if building.returncode:
                    raise SystemExit(wrong.strip() or "the site was not built")
                pack += reader(cameras, args, out, site)
        finally:
            if building and building.poll() is None:
                building.terminate()
                building.wait()
    for shot in pack:
        with Image.open(out / shot["file"]) as picture:
            shot["size"] = list(picture.size)
        print(out / shot["file"])
    if args.contact:
        print(contact([out / shot["file"] for shot in pack], out / "contact.png"))
    problems = [f"{shot['file']}: {shot['problem']}" + (f". Near: {', '.join(shot['near'])}" if shot.get("near") else "")
                for shot in pack if shot.get("problem")]
    (out / "pack.json").write_text(json.dumps({"sheets": args.sheets or [args.spec], "seconds": round(time.time() - started, 1),
                                               "files": pack, "problems": problems}, indent=2) + "\n", encoding="utf-8")
    if problems:
        print("\n".join(["PROBLEMS", *problems]), file=sys.stderr)
        raise SystemExit(1)


if __name__ == "__main__":
    try:
        main()
    except TimeoutError as stuck:
        raise SystemExit(str(stuck))
