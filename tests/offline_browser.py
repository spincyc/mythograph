"""Exercise actual generated service workers on one loopback origin.

Run with python -B tests/offline_browser.py from the repository root.
Requires Node and Chromium and the Python dependencies of tools/world.py.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import quopri
import subprocess
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from world import ChromiumCDP


class Site(SimpleHTTPRequestHandler):
    unavailable = set()
    requests = []

    def do_GET(self):
        self.requests.append(self.path)
        if self.path in self.unavailable:
            self.send_error(503)
        else:
            super().do_GET()

    def log_message(self, *args):
        pass


class Tab:
    def __init__(self, browser, url):
        self.browser = browser
        self.target = browser.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        self.session = browser.call("Target.attachToTarget", {"targetId": self.target, "flatten": True})["sessionId"]
        self.call("Page.enable")
        self.call("Network.enable")
        self.call("Network.setCacheDisabled", {"cacheDisabled": True})
        self.call("Page.navigate", {"url": url})
        browser._wait_event("Page.loadEventFired", self.session)
        if url.startswith("file:"):
            self.wait("window.atlasData")
        else:
            self.wait('window.atlasData && !saveOffline.hidden && navigator.serviceWorker.controller?.scriptURL === new URL("sw.js", location.href).href')
        if "#" in url and "#work/" not in url:
            self.wait('_MR.data?.id === location.hash.slice(1)')

    def call(self, method, params=None):
        return self.browser.call(method, params, self.session)

    def js(self, expression):
        return self.browser._eval(self.session, expression)

    def wait(self, expression):
        deadline = time.monotonic() + 30
        while time.monotonic() < deadline:
            if self.js(expression):
                return
            time.sleep(.05)
        raise AssertionError(f"Timed out waiting for {expression}")

    def close(self):
        self.browser.call("Target.closeTarget", {"targetId": self.target})

    def save(self, button, label):
        self.js(f"{button}.click()")
        self.wait(f"!{button}.disabled")
        actual = self.js(f"{button}.querySelector('span').textContent")
        assert label in actual, actual
        assert self.js(f'{button}.classList.contains("is-saved")') == (label == "Saved")

    def update(self):
        return self.js("""(async () => {
            const reg = await navigator.serviceWorker.getRegistration();
            const state = new Promise(resolve => {
                reg.onupdatefound = () => {
                    const worker = reg.installing;
                    worker.onstatechange = () => {
                        if (["installed", "redundant"].includes(worker.state)) resolve(worker.state);
                    };
                };
                setTimeout(() => resolve("timeout"), 15000);
            });
            await reg.update();
            return state;
        })()""")


def build(site, example=False, update=False, edition=""):
    subprocess.run(["node", "-e", """
        const { library } = require("./tools/data");
        const { buildSite } = require("./tools/build");
        const options = { vectorOnly: true };
        if (process.argv[2] === "True") {
          options.spec = "examples/collection.json";
          options.engine = "examples/custom-engine";
        }
        const data = library(options);
        if (process.argv[3] === "True") {
          data.title += " revised";
          data.worlds[0].name += " revised";
        }
        if (process.argv[4]) {
          data.title += " · " + process.argv[4];
          data.offered.figures["war-and-peace"].works["war-and-peace"].author += " · " + process.argv[4];
        }
        buildSite(data, process.argv[1], options);
    """, site, str(example), str(update), edition], cwd=ROOT, check=True)


def read_offline(browser, base):
    # Start a fresh page with the server shut down, including the first
    # request for this figure and study since the saved generation changed.
    tab = Tab(browser, base + "#work/the-wire-season-3")
    tab.wait("workReader.open && volumeFigure.textContent.includes('Stringer') && volumeDetail.querySelector('a[href]') !== null")
    tab.close()
    # An earlier address looks up where the work went.
    tab = Tab(browser, base + "#work/kay-editorial-radio-and-screen-credits")
    tab.wait("!libraryNotice.hidden && libraryNotice.textContent.includes('radio and screen credits')")
    tab.js("location.hash = '#study/mandeville'")
    tab.wait("document.querySelector('#workPlateDialog[open] iframe#workPlate')?.getClientRects().length")
    assert tab.js("location.hash === '#study/mandeville'")
    # Chromium isolates the sandboxed study. The snapshot includes its
    # rendered document, where the plate script fills in the selected stop.
    deadline = time.monotonic() + 10
    while time.monotonic() < deadline:
        archive = tab.call("Page.captureSnapshot", {"format": "mhtml"})["data"]
        if b'<strong id="place">Mount Joy</strong>' in quopri.decodestring(archive.encode()):
            break
        time.sleep(.1)
    else:
        raise AssertionError("The offline Mandeville study did not render its selected stop")
    tab.close()


def exercise(browser, site, server):
    base = f"http://127.0.0.1:{server.server_port}/"
    main_url = base + "#iliad-genealogy"
    example_url = base + "examples/#island"
    main = Tab(browser, main_url)
    # Reproduce the direct two-URL probe independently of the buttons.
    reply = main.js("""new Promise(resolve => {
        navigator.serviceWorker.addEventListener("message", ({data}) => {
            if (data.type !== "CACHE_PROGRESS") resolve(data);
        });
        navigator.serviceWorker.controller.postMessage({ type: "CACHE_WORLD", urls: ["index.html", "missing"] });
        setTimeout(() => resolve(null), 5000);
    })""")
    assert reply["type"] == "CACHE_PARTIAL" and reply["done"] == reply["failed"] == 1, reply
    assert reply["missing"] == ["missing"]
    assert not main.js('saveOffline.classList.contains("is-saved")')
    assert main.js('caches.match("data/manifest.json").then(Boolean)')
    assert not main.js('caches.match("data/links.json").then(Boolean)')
    example = Tab(browser, example_url)
    assert example.js('!atlasData.library && kinds.hidden && shelves.children.length === 2')
    assert main.js('caches.match("data/manifest.json").then(Boolean)')
    assert example.js('caches.match("data/manifest.json").then(Boolean)')
    assert len(main.js('caches.keys()')) == 2

    # Force two actual cache writes under quota pressure, then restore
    # storage and retry. Neither outcome should certify the whole atlas.
    example.js("""(async () => {
        for (const key of await caches.keys()) {
            const cache = await caches.open(key);
            await cache.delete("data/island.json");
            await cache.delete("thumbs/island.svg");
        }
    })()""")
    example.call("Storage.overrideQuotaForOrigin", {"origin": base, "quotaSize": 1})
    try:
        example.save("saveWorldOffline", "Failed")
    finally:
        example.call("Storage.overrideQuotaForOrigin", {"origin": base})
    example.save("saveWorldOffline", "Saved")
    assert not example.js('saveOffline.classList.contains("is-saved")')

    # Even intact sheet data cannot boot without the reader's manifest.
    # Evict it after installation, fail the download and retry just that file.
    example.js("""(async () => {
        for (const key of await caches.keys()) await (await caches.open(key)).delete("data/manifest.json");
    })()""")
    assert not example.js('caches.match("data/manifest.json").then(Boolean)')
    Site.unavailable.add("/examples/data/manifest.json")
    example.save("saveWorldOffline", "Partial")
    Site.unavailable.clear()
    Site.requests.clear()
    example.save("saveWorldOffline", "Saved")
    assert [p for p in Site.requests if p.startswith("/examples/data/")] == ["/examples/data/manifest.json"]
    assert example.js('caches.match("data/manifest.json").then(Boolean)')

    # A newly deployed payload at a stable URL must not enter the old
    # generation, even if that tab has never loaded this particular sheet.
    payload = site / "examples/data/sound.json"
    original = payload.read_bytes()
    payload.write_bytes(b"{}")
    assert example.js('fetch("data/sound.json").then(() => false, () => true)')
    assert not example.js('caches.match("data/sound.json").then(Boolean)')
    payload.write_bytes(original)
    example.js('location.hash = "sound"')
    example.wait('_MR.data?.id === "sound"')
    example.js('guide.click()')
    assert not example.js('saveWorldOffline.classList.contains("is-saved")')
    example.js('infoDialog.close()')

    # A sheet and an atlas can finish independently. The failed asset is
    # deliberately absent from the initial shell and only fetched on request.
    Site.unavailable.add("/data/taxonomy.json")
    main.save("saveOffline", "Partial")
    main.save("saveWorldOffline", "Saved")
    assert "Partial" in main.js("saveOffline.textContent")
    Site.unavailable.clear()
    Site.requests.clear()
    main.save("saveOffline", "Saved")
    assert [p for p in Site.requests if p.startswith("/data/")] == ["/data/taxonomy.json"]
    assert main.js('caches.match("data/taxonomy.json").then(Boolean)')
    for saved in ("data/links.json", "data/figures/the-wire.json", "data/studies/mandeville.html", "thumbs/figure-the-wire.svg"):
        assert main.js(f'caches.match("{saved}").then(Boolean)'), saved
    if (site / "data/tours.json").exists():
        assert main.js('caches.match("data/tours.json").then(Boolean)')
    example.save("saveOffline", "Saved")

    # A new generation must reproduce prior saves. A failed migration must
    # leave the old install serving a coherent edition, even on a warm reload.
    for tab, url, folder, nested in [(example, example_url, site / "examples", True), (main, main_url, site, False)]:
        old = tab.js("atlasData.title")
        search = folder / "data/search.json"
        old_search = search.read_bytes()
        build(folder, nested, update=True)
        Site.unavailable.add(("/examples" if nested else "") + "/data/manifest.json")
        assert tab.update() == "redundant"
        assert len(tab.js("caches.keys()")) == 2
        # Simulate eviction before installation, then save this file
        # again after the new generation has already started waiting.
        late = "data/search.json" if nested else "data/taxonomy.json"
        tab.js(f"""(async () => {{
            for (const key of await caches.keys()) await (await caches.open(key)).delete("{late}");
        }})()""")
        Site.unavailable.clear()
        Site.requests.clear()
        assert tab.update() == "installed"
        assert not any(p.endswith(".woff2") for p in Site.requests)
        assert tab.js('fetch("data/manifest.json").then(r => r.json()).then(m => m.title)') == old
        assert not tab.js(f'caches.match("{late}").then(Boolean)')
        if nested:
            # During a rollout the old index may still be served. The old
            # worker can save it, but the waiting worker must not reuse it.
            revised = search.read_bytes()
            assert revised != old_search
            search.write_bytes(old_search)
            tab.save("saveOffline", "Partial")
            assert tab.js('caches.match("data/search.json").then(Boolean)')
            search.write_bytes(revised)
        tab.save("saveOffline", "Saved")
        # Activation must no longer require the network for this addition.
        Site.unavailable.add(("/examples/" if nested else "/") + late)
        tab.close()
        other = main if nested else example
        other.wait("caches.keys().then(keys => keys.length === 2)")
        upgraded = Tab(browser, url)
        assert upgraded.js("atlasData.title") == old + " revised"
        assert upgraded.js(f'fetch("{late}").then(r => r.text())') == (folder / late).read_text()
        Site.unavailable.clear()
        if nested:
            example = upgraded
        else:
            main = upgraded

    main.call("ServiceWorker.enable")
    main.call("ServiceWorker.stopAllWorkers")
    main.close()
    example.close()
    server.shutdown()
    server.server_close()
    main = Tab(browser, main_url)
    example = Tab(browser, example_url)
    for tab in (main, example):
        assert tab.js('fetch("data/search.json").then(r => r.ok)')
        assert tab.js("atlasData.title.endsWith(' revised')")
    assert main.js('fetch("data/taxonomy.json").then(r => r.ok)')
    read_offline(browser, base)
    # Unregister and remove just one installation. The other remains usable.
    assert example.js("navigator.serviceWorker.getRegistration().then(reg => reg.unregister())")
    example.js("""(async () => {
        for (const key of await caches.keys()) {
            if (await (await caches.open(key)).match("data/manifest.json")) await caches.delete(key);
        }
    })()""")
    example.close()
    assert main.js('caches.match("data/manifest.json").then(Boolean)')
    main.close()


def renew(browser, site, server):
    """A reader who was here before a deployment can open what it changed."""
    base = f"http://127.0.0.1:{server.server_port}/"
    author = "document.querySelector('#workReader[open] .work-author')?.textContent.includes(%r)"

    # One tab reads while another asks for a figure that has changed. Both end
    # on the new edition, and the second shows the figure that was asked for.
    ask = "_MR.openEntry(_MR.libraryEntries().find(e => e.id === %r), %r)"
    wanted = ask % ("war-and-peace", "#work/war-and-peace")
    reading = Tab(browser, base)
    asking = Tab(browser, base)
    build(site, edition="second")
    asking.js(wanted)
    asking.wait(author % "second")
    assert asking.js("location.hash === '#work/war-and-peace' && atlasData.title.endsWith('second')")
    reading.wait("window.atlasData?.title.endsWith('second')")
    asking.js("workClose.click()")
    asking.wait("!workReader.open && !location.hash.includes('work/')")
    reading.close()

    # With one tab open, an ordinary reload is enough.
    build(site, edition="third")
    assert asking.update() == "installed"
    assert asking.js("atlasData.title.endsWith('second')")
    asking.js("location.reload()")
    asking.wait("window._MR?.openEntry && window.atlasData?.title.endsWith('third')")
    asking.js(wanted)
    asking.wait(author % "third")

    # With nothing newer to find, a failure is reported and nothing reloads.
    asking.js("workClose.click(); window.stale = true")
    Site.unavailable.add("/data/figures/the-wire.json")
    asking.js(ask % ("the-wire", "#work/the-wire-season-1"))
    asking.wait("document.body.textContent.includes('Could not load The Wire')")
    assert asking.js("window.stale && !workReader.open")
    Site.unavailable.clear()
    asking.close()


def run():
    scratch = ROOT / ".scratch" / "offline"
    scratch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as folder:
        site = Path(folder)
        build(site)
        build(site / "examples", example=True)
        with ChromiumCDP() as browser, ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=folder)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                exercise(browser, site, server)
            finally:
                server.shutdown()
        # Start from a clean origin and a first edition.
        build(site)
        with ChromiumCDP() as browser, ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=folder)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                renew(browser, site, server)
            finally:
                server.shutdown()
    print("Offline reader checks passed")


if __name__ == "__main__":
    run()
