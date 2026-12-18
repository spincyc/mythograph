"""Rasterize high-resolution world plates with Chromium (and optionally package sheets.tar.zst)."""
import base64
from contextlib import ExitStack
import fcntl
import io
import json
import math
import os
from pathlib import Path
import shutil
from subprocess import DEVNULL, PIPE, Popen, check_output, run
from tempfile import TemporaryDirectory

from PIL import Image

from verify import dimensions, plan

# Keep each Chromium viewport well below its Skia/compositor tile budget.
# On an 8400x5760 plate (viewBox 1400x960), 2100x1440 divides both axes by 4
# cleanly into exact integer SVG coordinates (350x240 units per tile).
TILE_MAX = 2100


def find_chromium():
    for candidate in (
        os.environ.get("CHROMIUM"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
        shutil.which("google-chrome"),
    ):
        if candidate:
            return candidate
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            candidate = pw.chromium.executable_path
            if candidate and Path(candidate).is_file():
                return candidate
    except Exception:
        pass
    raise RuntimeError("No Chromium executable found on PATH (or set CHROMIUM)")


class ChromiumCDP:
    """Minimal Chrome DevTools Protocol client over --remote-debugging-pipe."""

    def __init__(self, executable=None):
        self.executable = executable or find_chromium()
        self._profile = TemporaryDirectory(prefix="mythograph-cdp.")
        self._next_id = 1
        self._buf = bytearray()
        self._events = []

        # Pipes mapped to fd 3 (Chromium reads) and fd 4 (Chromium writes).
        c_read, p_write = os.pipe()
        p_read, c_write = os.pipe()
        self._p_write = p_write
        self._p_read = p_read

        def setup_fds():
            r = fcntl.fcntl(c_read, fcntl.F_DUPFD, 10)
            w = fcntl.fcntl(c_write, fcntl.F_DUPFD, 10)
            os.dup2(r, 3, inheritable=True)
            os.dup2(w, 4, inheritable=True)
            os.close(r)
            os.close(w)

        cmd = [
            self.executable,
            "--headless=new",
            "--remote-debugging-pipe",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--disable-extensions",
            "--disable-background-networking",
            "--disable-sync",
            "--disable-crash-reporter",
            "--disable-breakpad",
            "--no-first-run",
            "--hide-scrollbars",
            "--allow-file-access-from-files",
            f"--user-data-dir={self._profile.name}",
        ]
        env = os.environ.copy()
        env["HOME"] = self._profile.name
        env["XDG_CONFIG_HOME"] = os.path.join(self._profile.name, "config")
        env["XDG_CACHE_HOME"] = os.path.join(self._profile.name, "cache")

        self._proc = Popen(
            cmd,
            stdin=DEVNULL,
            stdout=DEVNULL,
            stderr=PIPE,
            env=env,
            pass_fds=(3, 4),
            preexec_fn=setup_fds,
        )
        os.close(c_read)
        os.close(c_write)

    def _send(self, message):
        payload = json.dumps(message, separators=(",", ":")).encode("utf-8") + b"\x00"
        view = memoryview(payload)
        sent = 0
        while sent < len(payload):
            sent += os.write(self._p_write, view[sent:])

    def _recv(self):
        while True:
            nul = self._buf.find(b"\x00")
            if nul != -1:
                raw = bytes(self._buf[:nul])
                del self._buf[:nul + 1]
                return json.loads(raw.decode("utf-8"))
            chunk = os.read(self._p_read, 1 << 20)
            if not chunk:
                err = self._proc.stderr.read().decode("utf-8", "replace") if self._proc.stderr else ""
                raise RuntimeError(f"Chromium CDP pipe closed unexpectedly.\n{err}")
            self._buf.extend(chunk)

    def call(self, method, params=None, session_id=None):
        msg_id = self._next_id
        self._next_id += 1
        req = {"id": msg_id, "method": method}
        if params is not None:
            req["params"] = params
        if session_id is not None:
            req["sessionId"] = session_id
        self._send(req)
        while True:
            msg = self._recv()
            if msg.get("id") == msg_id:
                if "error" in msg:
                    raise RuntimeError(f"CDP {method} failed: {msg['error']}")
                return msg.get("result", {})
            self._events.append(msg)

    def _wait_event(self, method, session_id):
        for i, ev in enumerate(self._events):
            if ev.get("method") == method and ev.get("sessionId") == session_id:
                return self._events.pop(i)
        while True:
            msg = self._recv()
            if msg.get("method") == method and msg.get("sessionId") == session_id:
                return msg
            self._events.append(msg)

    def _eval(self, session_id, expression):
        res = self.call(
            "Runtime.evaluate",
            {"expression": expression, "awaitPromise": True, "returnByValue": True},
            session_id,
        )
        if "exceptionDetails" in res:
            raise RuntimeError(f"SVG evaluation failed: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    def render_svg(self, svg_path, width, height, tile_max=TILE_MAX):
        """Rasterize a large SVG in viewBox-sliced tiles and stitch seamlessly."""
        cols = max(1, math.ceil(width / tile_max))
        rows = max(1, math.ceil(height / tile_max))
        tile_w = math.ceil(width / cols)
        tile_h = math.ceil(height / rows)

        target_id = self.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        session_id = self.call("Target.attachToTarget", {"targetId": target_id, "flatten": True})["sessionId"]
        try:
            self.call("Page.enable", {}, session_id)
            self.call("Runtime.enable", {}, session_id)
            cur_w, cur_h = tile_w, tile_h
            self.call(
                "Emulation.setDeviceMetricsOverride",
                {"width": cur_w, "height": cur_h, "deviceScaleFactor": 1, "mobile": False},
                session_id,
            )
            self._events.clear()
            self.call("Page.navigate", {"url": Path(svg_path).resolve().as_uri()}, session_id)
            self._wait_event("Page.loadEventFired", session_id)

            vx0, vy0, vw, vh = self._eval(
                session_id,
                """(async () => {
                    await document.fonts.ready;
                    const svg = document.documentElement;
                    const raw = (svg.getAttribute('viewBox') || '').trim();
                    const vb = raw ? raw.split(/[\\s,]+/).map(Number) : [];
                    return vb.length === 4
                        ? vb
                        : [0, 0, Number(svg.getAttribute('width')), Number(svg.getAttribute('height'))];
                })()""",
            )
            canvas = Image.new("RGB", (width, height))
            for r in range(rows):
                y0 = r * tile_h
                th = min(tile_h, height - y0)
                for c in range(cols):
                    x0 = c * tile_w
                    tw = min(tile_w, width - x0)
                    if tw != cur_w or th != cur_h:
                        self.call(
                            "Emulation.setDeviceMetricsOverride",
                            {"width": tw, "height": th, "deviceScaleFactor": 1, "mobile": False},
                            session_id,
                        )
                        cur_w, cur_h = tw, th
                    tvx = vx0 + (x0 / width) * vw
                    tvy = vy0 + (y0 / height) * vh
                    tvw = (tw / width) * vw
                    tvh = (th / height) * vh
                    self._eval(
                        session_id,
                        f"""new Promise(resolve => {{
                            const svg = document.documentElement;
                            svg.setAttribute('width', '{tw}');
                            svg.setAttribute('height', '{th}');
                            svg.setAttribute('viewBox', '{tvx:.12g} {tvy:.12g} {tvw:.12g} {tvh:.12g}');
                            svg.setAttribute('preserveAspectRatio', 'none');
                            requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)));
                        }})""",
                    )
                    shot = self.call(
                        "Page.captureScreenshot",
                        {
                            "format": "png",
                            "clip": {"x": 0, "y": 0, "width": tw, "height": th, "scale": 1},
                        },
                        session_id,
                    )
                    tile = Image.open(io.BytesIO(base64.b64decode(shot["data"]))).convert("RGB")
                    if tile.size != (tw, th):
                        raise RuntimeError(f"Expected tile {(tw, th)}, received {tile.size}")
                    canvas.paste(tile, (x0, y0))
            return canvas
        finally:
            try:
                self.call("Target.closeTarget", {"targetId": target_id})
            except Exception:
                pass

    def close(self):
        try:
            self.call("Browser.close")
        except Exception:
            pass
        for fd in (self._p_write, self._p_read):
            try:
                os.close(fd)
            except OSError:
                pass
        try:
            self._proc.wait(timeout=5)
        except Exception:
            self._proc.kill()
            self._proc.wait()
        self._profile.cleanup()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()


def save_plate(image, dest, fmt, is_ink=False):
    if fmt == "jpg":
        image.save(dest, "JPEG", quality=95, optimize=True)
    elif fmt == "png":
        out_img = image.convert("L") if is_ink else image
        out_img.save(dest, "PNG", optimize=True)
    else:
        raise ValueError(f"Unsupported image format: {fmt}")


def build(browser, temp, dest, options, world, with_sheets=False):
    key = world["id"]
    dest.mkdir(parents=True)
    export_cmd = ["node", "tools/export.js", temp, key]
    if not with_sheets:
        export_cmd.append("--world-only")
    export_cmd.extend(options)
    run(export_cmd, check=True)
    source = temp / key
    expected_svgs = world["sheets"] if with_sheets else len(world["styles"])
    if sum(1 for _ in source.rglob("*.svg")) != expected_svgs:
        raise ValueError(f"{key}: unexpected number of SVG sheets")
    for style in world["styles"]:
        name, fmt = style["folder"], style["format"]
        is_ink = bool(style.get("ink", style["id"] == "ink"))
        svg = source / name / "world.svg"
        with svg.open("rb") as file:
            width, height = dimensions(file, world["size"])
        image = browser.render_svg(svg, width, height)
        save_plate(image, dest / f"{name}.{fmt}", fmt, is_ink=is_ink)
        print("Rendered", key, name, flush=True)

    if with_sheets:
        # Use a continuous compression window across repeated map layers.
        archive = dest / "sheets.tar.zst"
        run([
            "tar", "--format=gnu", "--sort=name", "--mtime=@0", "--mode=u=rwX,go=rX",
            "--owner=0", "--group=0", "--numeric-owner", "-I", "zstd -10 -T0 --long=26 -q",
            "-cf", archive, "-C", temp, "--", key,
        ], check=True)
        run(["zstd", "-tq", archive], check=True)
    shutil.rmtree(source)


def retired_images(dest, files):
    # Keep unrelated files. When a previous sheets archive exists, retire only
    # images backed by it; in plates-only directories leave unrelated files alone.
    archive = dest / "sheets.tar.zst"
    if archive.is_symlink():
        raise ValueError(f"Cannot identify previous output in {dest}")
    if not archive.exists():
        return set()
    if not archive.is_file():
        raise ValueError(f"Cannot identify previous output in {dest}")
    retired = {p.name for p in dest.iterdir() if p.suffix in (".jpg", ".png")} - files
    if retired:
        listing = check_output(["tar", "--zstd", "--force-local", "-tf", archive], text=True)
        previous = set(listing.splitlines())
        for name in retired:
            if f"{dest.name}/{Path(name).stem}/world.svg" not in previous:
                raise ValueError(f"Unrecognized image in {dest}: {name}")
    return retired


def publish(staged, output, backup):
    # If a later installation fails, restore all earlier ones in reverse order.
    with ExitStack() as undo:
        for new in sorted(staged.iterdir()):
            dest = output / new.name
            if output.is_symlink() or dest.is_symlink():
                raise ValueError(f"Refusing to overwrite symlink {dest}")
            if not dest.exists():
                dest.parent.mkdir(parents=True, exist_ok=True)
                new.rename(dest)
                undo.callback(dest.rename, new)
                continue
            files = {p.name for p in new.iterdir()}
            saved = backup / new.name
            saved.mkdir(parents=True)
            for name in sorted(retired_images(dest, files) | files):
                target = dest / name
                if target.is_symlink() or (target.exists() and not target.is_file()):
                    raise ValueError(f"Refusing to overwrite {target}")
                if target.exists():
                    target.rename(saved / name)
                    undo.callback((saved / name).rename, target)
                if name in files:
                    (new / name).rename(target)
                    undo.callback(target.rename, new / name)
        undo.pop_all()


if __name__ == "__main__":
    out, flags, maps, with_sheets = plan(__doc__, allow_with_sheets=True)
    Path(".scratch").mkdir(exist_ok=True)
    with TemporaryDirectory(dir=".scratch", prefix="plates.") as folder:
        root = Path(folder)
        with ChromiumCDP() as browser:
            for item in maps:
                build(browser, root / "svg", root / "maps" / item["id"], flags, item, with_sheets=with_sheets)
        publish(root / "maps", out, root / "backup")
