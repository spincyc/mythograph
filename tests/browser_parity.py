#!/usr/bin/env python3
"""End-to-end headless Chromium CDP verification for Mythograph.

Exercises:
1. Lazy-loaded --site build via CDP Fetch interception (zero port binding required):
   - Library plates as lazily loaded images, with figures, studies and earlier addresses left unrequested
   - Kinds and region filtering in the library, debounced global search, lazy world hydration
   - Muted-route state fixes, Space button guard, Books of Babel live "All 64 Ringdoms" toggle
   - Memory reclamation (library <-> reader canvas zeroing) and per-process RSS profiling
2. Standalone --vector-only offline HTML build (zero network requests)
3. Canvas2D vs SVG parity across map, genealogy, timeline and selected analytical views
"""
import argparse
import base64
import gzip
import io
import json
import mimetypes
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO / "tools"))
from world import ChromiumCDP

ORIGIN = "http://mythograph.test"
MIME_OVERRIDES = {
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".webmanifest": "application/manifest+json",
    ".txt": "text/plain; charset=utf-8",
}


def mime_for(path: Path) -> str:
    return MIME_OVERRIDES.get(path.suffix.lower()) or mimetypes.guess_type(path.name)[0] or "application/octet-stream"


def proc_tree_rss(root_pid: int):
    out = subprocess.check_output(["ps", "-o", "pid=,ppid=,rss=,args=", "-e"], text=True)
    rows = []
    for line in out.strip().splitlines():
        parts = line.split(None, 3)
        if len(parts) == 4:
            rows.append((int(parts[0]), int(parts[1]), int(parts[2]), parts[3]))
    tree = {root_pid}
    changed = True
    while changed:
        changed = False
        for cp, pp, _, _ in rows:
            if pp in tree and cp not in tree:
                tree.add(cp)
                changed = True
    renderers = []
    gpu = 0.0
    total = 0.0
    for cp, _, rss, args in rows:
        if cp in tree:
            mb = rss / 1024.0
            total += mb
            if "--type=renderer" in args:
                renderers.append(round(mb, 1))
            elif "--type=gpu-process" in args:
                gpu += mb
    return round(total, 1), round(max(renderers) if renderers else 0.0, 1), round(gpu, 1)


class SiteCDP(ChromiumCDP):
    """ChromiumCDP subclass that serves a local --site directory over CDP Fetch.requestPaused."""

    def __init__(self, site_dir: Path):
        super().__init__()
        self.site_dir = site_dir.resolve()
        self.served_paths = []
        self.missing_paths = []
        self.font_delay = 0
        self._held = []

    def _fulfill_paused(self, ev, held=False):
        params = ev["params"]
        req_id = params["requestId"]
        url = params["request"]["url"]
        if self.font_delay and not held and url.endswith(".woff2"):
            self._held.append((time.monotonic() + self.font_delay, ev))
            return
        sid = ev.get("sessionId")
        if url.startswith(ORIGIN):
            rel = url[len(ORIGIN):].split("?", 1)[0].split("#", 1)[0].lstrip("/")
            if not rel:
                rel = "index.html"
            target = (self.site_dir / rel).resolve()
            if target.is_file() and str(target).startswith(str(self.site_dir)):
                data = target.read_bytes()
                self.served_paths.append(rel)
                self._send({
                    "id": self._alloc_id(),
                    "method": "Fetch.fulfillRequest",
                    "params": {
                        "requestId": req_id,
                        "responseCode": 200,
                        "responseHeaders": [
                            {"name": "Content-Type", "value": mime_for(target)},
                            {"name": "Cache-Control", "value": "no-cache"},
                        ],
                        "body": base64.b64encode(data).decode("ascii"),
                    },
                    **({"sessionId": sid} if sid else {}),
                })
                return
            self.missing_paths.append(rel)
            self._send({
                "id": self._alloc_id(),
                "method": "Fetch.fulfillRequest",
                "params": {
                    "requestId": req_id,
                    "responseCode": 404,
                    "responseHeaders": [{"name": "Content-Type", "value": "text/plain"}],
                    "body": base64.b64encode(b"Not found").decode("ascii"),
                },
                **({"sessionId": sid} if sid else {}),
            })
            return
        self._send({
            "id": self._alloc_id(),
            "method": "Fetch.continueRequest",
            "params": {"requestId": req_id},
            **({"sessionId": sid} if sid else {}),
        })

    def _alloc_id(self):
        mid = self._next_id
        self._next_id += 1
        return mid

    def call(self, method, params=None, session_id=None):
        msg_id = self._alloc_id()
        req = {"id": msg_id, "method": method}
        if params is not None:
            req["params"] = params
        if session_id is not None:
            req["sessionId"] = session_id
        self._send(req)
        while True:
            msg = self._recv()
            if msg.get("method") == "Fetch.requestPaused":
                self._fulfill_paused(msg)
                continue
            if msg.get("id") == msg_id:
                if "error" in msg:
                    raise RuntimeError(f"CDP {method} failed: {msg['error']}")
                return msg.get("result", {})
            if "id" not in msg:
                self._events.append(msg)

    def pump(self, duration_s: float):
        deadline = time.perf_counter() + duration_s
        while time.perf_counter() < deadline:
            # Round-trip a cheap evaluation to flush any queued Fetch.requestPaused events
            self.call("Browser.getVersion")
            while self._held and self._held[0][0] <= time.monotonic():
                self._fulfill_paused(self._held.pop(0)[1], held=True)
            time.sleep(0.03)


def eval_js(cdp, sid, expr, await_promise=False):
    res = cdp.call(
        "Runtime.evaluate",
        {"expression": expr, "returnByValue": True, "awaitPromise": await_promise},
        session_id=sid,
    )
    if "exceptionDetails" in res:
        raise RuntimeError(f"JS exception: {res['exceptionDetails']}")
    return res.get("result", {}).get("value")


def snap_metrics(cdp, sid, label):
    cdp.call("HeapProfiler.collectGarbage", session_id=sid)
    m = {x["name"]: x["value"] for x in cdp.call("Performance.getMetrics", session_id=sid)["metrics"]}
    dom = cdp.call("Memory.getDOMCounters", session_id=sid)
    tot, max_rend, gpu = proc_tree_rss(cdp._proc.pid)
    info = {
        "label": label,
        "heapUsedMiB": round(m.get("JSHeapUsedSize", 0) / 1048576, 1),
        "nodes": dom.get("nodes", 0),
        "listeners": dom.get("jsEventListeners", 0),
        "maxRendererRSSMiB": max_rend,
        "gpuRSSMiB": gpu,
        "totalRSSMiB": tot,
        "scriptDurS": round(m.get("ScriptDuration", 0), 3),
    }
    print(f"[{label}] heap={info['heapUsedMiB']}MiB nodes={info['nodes']} maxRendererRSS={max_rend}MiB gpu={gpu}MiB script={info['scriptDurS']}s")
    return info


def run_site_checks(site_dir: Path, shot_dir: Path | None = None):
    print("\n=== 1. Live --site CDP Check (Lazy Hydration, Memory, Search, Babel 64, Bugs) ===")
    with SiteCDP(site_dir) as cdp:
        tid = cdp.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        sid = cdp.call("Target.attachToTarget", {"targetId": tid, "flatten": True})["sessionId"]
        cdp.call("Page.enable", session_id=sid)
        cdp.call("Runtime.enable", session_id=sid)
        cdp.call("Performance.enable", session_id=sid)
        cdp.call("HeapProfiler.enable", session_id=sid)
        cdp.call("Fetch.enable", {"patterns": [{"urlPattern": f"{ORIGIN}/*"}]}, session_id=sid)
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 2, "mobile": False}, session_id=sid)

        t0 = time.perf_counter()
        cdp.call("Page.navigate", {"url": f"{ORIGIN}/index.html"}, session_id=sid)

        def wait_for(expr):
            # A busy machine can need many seconds for one sheet.
            deadline = time.monotonic() + 60
            while time.monotonic() < deadline:
                cdp.pump(0.05)
                if eval_js(cdp, sid, expr):
                    return
            raise AssertionError(f"Timed out waiting for {expr}")

        def settled(also="true"):
            wait_for("document.getElementById('library').hidden && _MR.data && _MR.rendered.valid && !_MR.anim && (%s)" % also)

        # A study can share a collection's title, and a plate can show any sheet.
        # Ask for the collection and follow the link to its first sheet.
        find = "_MR.libraryEntries().find(e => e.sheets && e.title === %s).el"

        def open_collection(title):
            wait_for("!document.getElementById('library').hidden && document.querySelector('#shelves a')?.getClientRects().length")
            eval_js(cdp, sid, """(() => {
                const more = document.getElementById('catalogMore');
                while (!more.hidden) more.click();
                const card = %s;
                (card.querySelector('.holding-parts a') || card.querySelector('a')).click();
            })()""" % (find % json.dumps(title)))

        wait_for("window.atlasData?.library && document.querySelector('#shelves img')?.getClientRects().length")
        load_s = time.perf_counter() - t0
        cdp.pump(0.5)

        eval_js(cdp, sid, """(() => {
            window.__errs = [];
            window.addEventListener('error', e => window.__errs.push(e.message || String(e)));
            window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason)));
        })()""")

        manifest = json.loads((site_dir / "data" / "manifest.json").read_text(encoding="utf-8"))
        # Pages packs the world list and styles. Read the same metadata from
        # disk for our expectations while Chromium loads the original files.
        if "_gzip" in manifest:
            manifest.update(json.loads(gzip.decompress(base64.b64decode(manifest.pop("_gzip")))))
        # The index of earlier addresses, the figures and the studies wait until asked for.
        assert not any(p.startswith(("data/links", "data/figures", "data/studies")) for p in cdp.served_paths)
        for entry in manifest["library"]:
            assert (site_dir / entry["img"]).is_file(), entry["id"]
            folder, suffix = {"figure": ("figures", ".json"), "study": ("studies", ".html")}.get(entry["kind"], (None, None))
            if folder and entry.get("works"):
                assert (site_dir / "data" / folder / (entry["id"] + suffix)).is_file(), entry["id"]
        assert not (site_dir / "data/works").exists() and not (site_dir / "data/works.json").exists()
        # The manifest advertises the catalogue without embedding or prefetching it.
        assert "data/taxonomy.json" not in cdp.served_paths
        assert "taxonomy" not in manifest and manifest["_taxonomyUrl"] == "data/taxonomy.json"
        taxonomy = eval_js(cdp, sid, "fetch(atlasData._taxonomyUrl).then(r => r.json())", await_promise=True)
        assert taxonomy == json.loads((site_dir / "data/taxonomy.json").read_text(encoding="utf-8"))
        manifest_ids = {w["id"] for w in manifest["worlds"]}
        assert all(c["worldId"] in manifest_ids and c["visualForms"] for c in taxonomy["collections"])
        expected_worlds = len(manifest["worlds"])
        expected_entries = len({w.get("title") or w["name"] for w in manifest["worlds"]}) + len(manifest["library"])
        landing = eval_js(cdp, sid, """(() => ({
            entries: document.querySelectorAll('#shelves > li').length,
            images: document.querySelectorAll('#shelves .plate img[loading=lazy]').length,
            plateCanvases: document.querySelectorAll('#shelves canvas').length,
            allCanvases: [...document.querySelectorAll('canvas')].map(c => ({id: c.id, w: c.width, h: c.height})),
            worlds: atlasData.worlds.length,
        }))()""")
        print(f"Loaded --site in {load_s:.2f}s:", landing)
        assert landing["worlds"] == expected_worlds, (landing, expected_worlds)
        assert landing["entries"] == min(expected_entries, 48), (landing, expected_entries)
        assert landing["images"] == landing["entries"], "Every --site entry must use a lazily loaded image"
        assert eval_js(cdp, sid, "_MR.libraryEntries().length") == expected_entries
        assert landing["plateCanvases"] == 0, "Zero <canvas> elements should exist on --site library plates"
        packed_previews = manifest["worlds"][0]["_thumbUrl"].endswith(".svg.json")
        if packed_previews:
            wait_for("document.querySelector('#shelves img[data-plate]')?.naturalWidth > 100")
            assert 0 < len({p for p in cdp.served_paths if p.endswith(".svg.json")}) < landing["entries"]
        m_landing = snap_metrics(cdp, sid, "site-landing@1440x900@2x")

        # Test #catalogFilter matches regions ("Shire" -> Lord of the Rings)
        reg_filter = eval_js(cdp, sid, r"""(() => {
            const inp = document.getElementById('catalogFilter');
            inp.value = 'Shire';
            inp.dispatchEvent(new Event('input', {bubbles: true}));
            const vis = [...document.querySelectorAll('#shelves strong')].map(e => e.textContent);
            inp.value = '';
            inp.dispatchEvent(new Event('input', {bubbles: true}));
            return vis;
        })()""")
        print("Catalog region filter ('Shire'):", reg_filter)
        assert any("Lord of the Rings" in s for s in reg_filter), reg_filter

        # A kind shows every collection that has such a sheet, and every figure of
        # that kind, with the sheet or figure as its plate.
        kinds = eval_js(cdp, sid, """(() => {
            const titles = () => {
                const more = document.getElementById('catalogMore');
                while (!more.hidden) more.click();
                return [...document.querySelectorAll('#shelves strong')].map(e => e.textContent);
            };
            const pick = kind => { document.querySelector(`#kinds [data-kind="${kind}"]`).click(); return titles(); };
            const type = text => {
                const box = document.getElementById('catalogFilter');
                box.value = text;
                box.dispatchEvent(new Event('input', {bubbles: true}));
                return titles();
            };
            const tree = pick('tree'), timeline = pick('timeline');
            const earthsea = [...document.querySelectorAll('#shelves > li')].find(e => e.querySelector('strong').textContent === 'Earthsea');
            const image = earthsea.querySelector('img');
            const selected = [image.dataset.plate || image.getAttribute('src'), earthsea.querySelector('a').hash];
            pick('');
            const result = { tree, timeline, selected, section: type('cross-section'), city: type('city map') };
            type('');
            return result;
        })()""")
        print("Library kinds:", {k: len(v) for k, v in kinds.items()})
        charts = {}
        for w in manifest["worlds"]:
            charts.setdefault(w["chart"], set()).add(w["title"])
        assert sorted(kinds["tree"]) == sorted(charts["genealogy"]), kinds["tree"]
        assert {"Middlemarch", "Wuthering Heights"} <= set(kinds["tree"]), kinds["tree"]
        assert sorted(kinds["timeline"]) == sorted(charts["timeline"]), kinds["timeline"]
        assert {"Earthsea", "Salvation’s Child"} <= set(kinds["timeline"]), kinds["timeline"]
        assert {"The Solar Cycle", "The Rifters Trilogy"} <= set(kinds["section"]), kinds["section"]
        assert {"Foundation", "Mrs Dalloway"} <= set(kinds["city"]), kinds["city"]
        earthsea = "thumbs/earthsea-timeline.svg" + (".json" if packed_previews else "")
        assert kinds["selected"] == [earthsea, "#earthsea-timeline"], kinds["selected"]

        # Test global search (compact search.json, async hydration + O(N) bucketing)
        eval_js(cdp, sid, "document.getElementById('searchAll').click()")
        cdp.pump(0.25)
        eval_js(cdp, sid, """(() => {
            const q = document.getElementById('query');
            q.value = 'Severian';
            q.dispatchEvent(new Event('input', {bubbles: true}));
        })()""")
        wait_for("document.querySelector('#matches [data-hit]')?.textContent.includes('Severian')")
        search_res = eval_js(cdp, sid, """(() => ({
            hits: document.querySelectorAll('#matches [data-hit]').length,
            first: document.querySelector('#matches [data-hit]')?.textContent?.trim() || '',
        }))()""")
        print("Global search ('Severian'):", search_res)
        assert search_res["hits"] > 0 and "Severian" in search_res["first"], search_res
        eval_js(cdp, sid, "document.querySelector('#finder .close').click()")
        cdp.pump(0.1)

        # Open Malazan -> All volumes -> 5K resize -> verify memory -> Back to library -> verify canvas zeroing!
        open_collection("Malazan")
        settled("_MR.data.title === 'Malazan'")
        m_mal = snap_metrics(cdp, sid, "site-malazan@1440x900@2x")

        # Exercise the actual controls without writing to the host clipboard.
        citations = eval_js(cdp, sid, """(async () => {
            const $ = id => document.getElementById(id);
            const copies = [], messages = [];
            Object.defineProperty(navigator, 'clipboard', { configurable: true,
                value: { async writeText(text) { copies.push(text); } } });
            const copy = async button => {
                button.click();
                await Promise.resolve();
                messages.push(document.querySelector('dialog[open] #toast:not([hidden])')?.textContent);
            };
            $('guide').click();
            await copy($('copyBibtex'));
            await copy($('copyCsl'));
            $('infoDialog').close();
            $('shareLink').click();
            await Promise.resolve();
            const shareMsg = document.querySelector('#toast:not([hidden])')?.textContent;
            delete navigator.clipboard;
            return { copies, messages, shareMsg, id: _MR.data.id };
        })()""", await_promise=True)
        bib, csl, shared = citations["copies"]
        assert citations["messages"] == ["BibTeX copied.", "CSL-JSON copied."], citations
        assert citations["shareMsg"] == "Link copied", citations
        url = "https://spincyc.github.io/mythograph/#"
        assert bib.startswith("@misc{") and url + citations["id"] in bib
        assert json.loads(csl)[0]["URL"] == url + citations["id"] and manifest["revision"] in bib
        assert f"#{citations['id']}" in shared, shared

        # Test muted-route fix: pick 1st book, add 2nd route, mute both -> overlay must clear!
        mute_check = eval_js(cdp, sid, """(() => {
            const b = document.querySelector('#books [data-book-pick]');
            if (b) b.click();
            const add = document.querySelector('.roster-add:not(.added)');
            if (add) add.click();
            const mutes = [...document.querySelectorAll('#routeChips [data-mute]')];
            for (const m of mutes) m.click();
            const chips = mutes.length;
            // Verify Space on focused button does NOT hijack button activation
            const clearBtn = document.getElementById('clearRoutes');
            clearBtn.focus();
            const ev = new KeyboardEvent('keydown', {key: ' ', bubbles: true, cancelable: true});
            clearBtn.dispatchEvent(ev);
            return {mutedCount: chips, spacePrevented: ev.defaultPrevented};
        })()""")
        print("Mute & Space-guard check:", mute_check)
        assert mute_check["mutedCount"] >= 2, mute_check
        assert mute_check["spacePrevented"] is False, "Space on focused button must NOT be hijacked!"

        # Resize to 5K (2560x1440@2x)
        t_5k = time.perf_counter()
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 2560, "height": 1440, "deviceScaleFactor": 2, "mobile": False}, session_id=sid)
        settled('_MR.viewW > 2000')
        m_5k = snap_metrics(cdp, sid, "site-malazan@2560x1440@2x")
        print(f"5K resize settled in {time.perf_counter() - t_5k:.2f}s")

        # Return to library and confirm canvas reclamation!
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 2, "mobile": False}, session_id=sid)
        eval_js(cdp, sid, "document.getElementById('back').click()")
        wait_for("document.getElementById('baseCanvas').width === 0")
        reclaimed = eval_js(cdp, sid, """['baseCanvas','overlayCanvas','hoverCanvas'].map(id => {
            const c = document.getElementById(id); return {id, w: c.width, h: c.height};
        })""")
        print("Canvases after #back:", reclaimed)
        assert all(c["w"] == 0 and c["h"] == 0 for c in reclaimed), f"Reader canvases must shrink to 0x0 on library(): {reclaimed}"
        snap_metrics(cdp, sid, "site-after-back-reclaim")

        # Open Books of Babel -> toggle All 64 Ringdoms live -> screenshot!
        open_collection("The Books of Babel")
        settled("_MR.data.title === 'The Books of Babel'")
        babel_state = eval_js(cdp, sid, """(() => {
            const btn = document.getElementById('allLevelsBtn');
            const before = btn ? {hidden: document.getElementById('levelsQuick').hidden, pressed: btn.getAttribute('aria-pressed'), text: btn.textContent.trim()} : null;
            if (btn) btn.click();
            const after = btn ? {pressed: btn.getAttribute('aria-pressed')} : null;
            return {realm: document.getElementById('realm').textContent, before, after};
        })()""")
        settled()
        print("Babel All-64-Ringdoms live toggle:", babel_state)
        assert babel_state["before"] and not babel_state["before"]["hidden"], babel_state
        assert babel_state["before"]["pressed"] == "false" and babel_state["after"]["pressed"] == "true", babel_state
        if shot_dir:
            shot = cdp.call("Page.captureScreenshot", {"format": "png"}, session_id=sid)
            (shot_dir / "babel-64-live.png").write_bytes(base64.b64decode(shot["data"]))

        # Back to library -> open The Divine Comedy -> verify generalized elevation legend & All 33 Realms toggle
        eval_js(cdp, sid, "document.getElementById('back').click()")
        open_collection("The Divine Comedy")
        settled("_MR.data.title === 'The Divine Comedy'")
        dante_state = eval_js(cdp, sid, """(() => {
            const btn = document.getElementById('allLevelsBtn');
            const label = document.getElementById('allLevelsLabel')?.textContent?.trim() || '';
            const major = document.getElementById('major')?.textContent?.trim() || '';
            const before = btn ? {hidden: document.getElementById('levelsQuick').hidden, pressed: btn.getAttribute('aria-pressed'), label} : null;
            if (btn) btn.click();
            const after = btn ? {pressed: btn.getAttribute('aria-pressed')} : null;
            return {realm: document.getElementById('realm').textContent, major, before, after};
        })()""")
        cdp.pump(0.5)
        print("Divine Comedy All-33-Realms live toggle:", dante_state)
        assert dante_state["before"] and not dante_state["before"]["hidden"], dante_state
        assert dante_state["before"]["pressed"] == "false" and dante_state["after"]["pressed"] == "true", dante_state
        assert "ringdom" not in dante_state["major"].lower(), dante_state

        # Verify Genealogy v2 overlay toggle & Timeline v2 multi-volume book dimming live in the reader
        eval_js(cdp, sid, "document.getElementById('back').click()")
        open_collection("The Solar Cycle")
        settled("_MR.data.title === 'The Solar Cycle'")
        opened_gen = eval_js(cdp, sid, """(() => {
            const b = document.querySelector('#mapTabs button[data-map-id="solar-cycle-genealogy"]')
                || [...document.querySelectorAll('#mapTabs button')].find(el => /\\b(genealogy|tree)\\b/i.test(el.textContent));
            if (b) b.click();
            return !!b;
        })()""")
        settled("_MR.data.id === 'solar-cycle-genealogy'")
        gen_state = eval_js(cdp, sid, """(() => {
            document.getElementById('displayBtn')?.click();
            const ovChk = document.querySelector('#displayGroups input[data-disp="genealogyOverlays"]');
            const hasOvToggle = !!ovChk && ovChk.checked === true && !ovChk.closest('[data-row]')?.hidden;
            if (ovChk) { ovChk.checked = false; ovChk.dispatchEvent(new Event('change', {bubbles: true})); }
            return { hasOvToggle, afterUncheck: ovChk ? ovChk.checked : null };
        })()""")
        cdp.pump(0.3)
        opened_tl = eval_js(cdp, sid, """(() => {
            const b = document.querySelector('#mapTabs button[data-map-id="solar-cycle-timeline"]')
                || [...document.querySelectorAll('#mapTabs button')].find(el => el.textContent.toLowerCase().includes('timeline'));
            if (b) b.click();
            return !!b;
        })()""")
        settled("_MR.data.id === 'solar-cycle-timeline'")
        tl_state = eval_js(cdp, sid, """(() => {
            const visibleBooks = document.querySelectorAll('#books [data-book-pick]').length;
            const totalBooks = atlasData.worlds.find(w => w.id === 'solar-cycle-timeline')?.books?.length || 0;
            const focusChk = document.querySelector('#displayGroups input[data-disp="focusActiveBooks"]');
            return { visibleBooks, totalBooks, hasFocusToggle: !!focusChk && !focusChk.closest('[data-row]')?.hidden };
        })()""")
        gen_tl_check = {"openedGen": opened_gen, **gen_state, "openedTl": opened_tl, **tl_state}
        print("Solar Cycle v2 genealogy & timeline live check:", gen_tl_check)
        assert gen_tl_check["openedGen"] and gen_tl_check["hasOvToggle"] and gen_tl_check["afterUncheck"] is False, gen_tl_check
        assert gen_tl_check["openedTl"] and gen_tl_check["totalBooks"] == 12 and gen_tl_check["visibleBooks"] >= 4 and gen_tl_check["hasFocusToggle"], gen_tl_check

        # The event index offers a keyboard-accessible first zoom on phones.
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True}, session_id=sid)
        eval_js(cdp, sid, """(async () => {
            await _MR.openShelf(atlasData.worlds.find(w => w.id === 'odyssey-timeline'));
        })()""")
        settled("_MR.data.id === 'odyssey-timeline'")
        mobile = eval_js(cdp, sid, """(() => {
            const $ = id => document.getElementById(id);
            const overview = _MR.data.books.find(b => b.unit === "overview");
            _MR.setBooks([overview]);
            const count = _MR.routes[0].stops.length;
            $('booksAll').click();
            const parts = _MR.selectedBooks.map(b => b.unit);
            const ordinals = [...document.querySelectorAll('.vol-num')].map(el => el.textContent);
            const picked = $('bookCount').textContent;
            const first = document.querySelector('#indexItems button');
            first.click();
            const answer = { count, parts, ordinals, picked, index: $('diagramIndex').open, label: $('visitName').textContent,
                cited: !!document.querySelector('.claim-links a'), shown: !$('callout').hidden,
                inert: $('drawer').inert, zoom: _MR.scale / _MR.fitted };
            $('hideVisit').click();
            answer.focus = document.activeElement.id;
            $('drawerToggle').click();
            answer.restored = !document.getElementById('drawer').inert && document.activeElement === first;
            return answer;
        })()""")
        print("Mobile event index and whole poem:", mobile)
        assert mobile["index"] and mobile["label"] and mobile["inert"] and mobile["shown"] and mobile["zoom"] > 4, mobile
        assert mobile["focus"] == "drawerToggle" and mobile["restored"] and mobile["cited"], mobile
        assert mobile["ordinals"] == ["All", "1", "2", "3"] and mobile["picked"] == "3 of 3", mobile
        assert mobile["count"] >= 26 and mobile["parts"] == ["part"] * 3, mobile
        # The live region debounces announcements while Chromium repaints.
        # Wait for the requested content, since the previous cue can still be present.
        def wait_for_speech(expected):
            deadline = time.monotonic() + 30
            while True:
                speech = eval_js(cdp, sid, """(() => {
                    const regions = document.querySelectorAll('#atlasLiveRegion[aria-live="polite"].sr-only');
                    return regions.length === 1 ? regions[0].textContent : "";
                })()""")
                if expected in speech:
                    return speech
                if time.monotonic() >= deadline:
                    raise AssertionError(f"Expected {expected!r} in live region, got {speech!r}")
                cdp.pump(0.05)

        speech = wait_for_speech(mobile["label"])
        assert mobile["label"] in speech and "Local date" in speech and "Local calendar" in speech, speech

        # A chronology and a reading sequence are distinct indexes of the same events.
        order = eval_js(cdp, sid, """(() => {
            const rows = () => [...document.querySelectorAll('#indexItems [data-diag-event]')].map(b=>b.dataset.diagEvent);
            const modes = document.querySelectorAll('#indexModes button');
            const story = rows();
            modes[1].click();
            const reading = rows();
            modes[2].click();
            document.querySelector('#indexItems [data-diag-link]').click();
            const endpoints = document.querySelectorAll('#visits [data-diag-event]').length;
            document.querySelector('#visits [data-diag-event]').click();
            const located = !!document.querySelector('#visits .diag-locator');
            return {story, reading, endpoints, located};
        })()""")
        assert order["story"] != order["reading"] and sorted(order["story"]) == sorted(order["reading"])
        assert order["endpoints"] == 2 and order["located"], order
        projection = eval_js(cdp, sid, """(() => {
            const button = document.querySelector('#dynModes [data-dyn-proj][aria-pressed="false"]');
            button.click();
            return button.textContent;
        })()""")
        wait_for_speech("Projection " + projection)

        # First observation of the newly opened sheet used to dismiss a searched card.
        eval_js(cdp, sid, "document.getElementById('back').click()")
        eval_js(cdp, sid, """(() => {
            document.getElementById('searchAll').click();
            const q = document.getElementById('query');
            q.value = 'Cotillion';
            q.dispatchEvent(new Event('input', {bubbles: true}));
        })()""")
        wait_for("document.querySelector('#matches [data-hit]')?.textContent.includes('Cotillion')")
        eval_js(cdp, sid, "document.querySelector('#matches [data-hit]').click()")
        settled("!document.getElementById('callout').hidden")
        identity = eval_js(cdp, sid, """(() => {
            const answer = {
                name: document.getElementById('visitName').textContent,
                open: !document.getElementById('callout').hidden,
                era: document.getElementById('visits').textContent.includes('Malazan Empire'),
                forms: [...document.querySelectorAll('#visits .name-form b')].map(b=>b.textContent),
                travelers: [...new Set([...document.querySelectorAll('#visits [data-xref-traveler]')].map(b=>b.dataset.xrefTraveler))],
            };
            document.querySelector('#visits [data-xref-traveler="dancer"]').click();
            return answer;
        })()""")
        # Both directions now commit through the asynchronous reading loader.
        wait_for("_MR.routes[0]?.name === 'Dancer' && document.querySelector('#dockAlso [data-xref-node]') !== null")
        identity["route"] = eval_js(cdp, sid, "_MR.routes[0].name")
        identity["follow"] = eval_js(cdp, sid, "document.getElementById('follow').textContent.includes('Cotillion')")
        eval_js(cdp, sid, "document.querySelector('#dockAlso [data-xref-node]').click()")
        wait_for("!document.getElementById('callout').hidden && document.getElementById('visitName').textContent === 'Dancer / Cotillion'")
        identity["back"] = eval_js(cdp, sid, "document.getElementById('visitName').textContent")
        assert identity["open"] and identity["era"] and identity["name"] == identity["back"] == "Dancer / Cotillion", identity
        assert sorted(identity["travelers"]) == ["cotillion", "dancer"] and identity["route"] == "Dancer", identity
        assert identity["forms"] == ["Dorin Rav", "Dancer", "Cotillion", "The Rope"] and identity["follow"], identity
        print("Mobile identity, routes and chronology links", identity)

        check_touch(cdp, sid, settled)

        # Verify 0 console/page errors and 0 404s
        errs = eval_js(cdp, sid, "window.__errs")
        check_faces(cdp, sid, settled)
        errs.extend(event["params"] for event in cdp._events
                    if event.get("method") == "Runtime.consoleAPICalled" and event["params"]["type"] == "error")
        print("Page errors:", errs, "404s:", cdp.missing_paths)
        assert not errs, f"JS errors occurred: {errs}"
        assert not cdp.missing_paths, f"Missing --site assets (404): {cdp.missing_paths}"
        return {"landing": m_landing, "malazan": m_mal, "malazan5k": m_5k}


def check_touch(cdp, sid, settled):
    # A tap opens a card where the finger is. The click that the browser sends
    # after the touch must not press what the card has put there.
    cdp.call("Emulation.setTouchEmulationEnabled", {"enabled": True}, session_id=sid)
    eval_js(cdp, sid, """(() => {
        window.__pressed = [];
        document.addEventListener('click', e => { if (!e.target.closest('#viewport')) __pressed.push(e.target.id || e.target.textContent); }, true);
    })()""")
    tapped = 0
    for world_id in ("malazan", "malazan-genealogy", "malazan-timeline"):
        eval_js(cdp, sid, "_MR.openShelf(atlasData.worlds.find(w => w.id === %s))" % json.dumps(world_id), await_promise=True)
        settled("_MR.data.id === %s" % json.dumps(world_id))
        marks = """(() => {
            const g = _MR.getCurrentGeom(), low = [];
            const all = g?.nodeById?.size ? [...g.nodeById.values()].map(n => n.at) : g?.eventById?.size
                ? [...g.eventById.values()].map(e => e.at) : Object.values(_MR.data.places.settlements);
            for (const at of all) {
                const x = _MR.viewLeft + _MR.x + at[0] * _MR.scale, y = _MR.viewTop + _MR.y + at[1] * _MR.scale;
                if (x > 12 && x < innerWidth - 12 && y > innerHeight * 0.57 && y < innerHeight - 60
                    && document.elementFromPoint(x, y)?.closest('#viewport')) low.push([x, y]);
            }
            return low;
        })()"""
        for x, y in eval_js(cdp, sid, marks)[:4]:
            eval_js(cdp, sid, """(() => {
                document.getElementById('hideVisit').click();
                _MR.fit(_MR.openFrame || _MR.frame, false);
                __pressed.length = 0;
            })()""")
            settled()
            cdp.call("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]}, session_id=sid)
            cdp.call("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}, session_id=sid)
            settled("!document.getElementById('callout').hidden")
            cdp.pump(0.4)
            state = eval_js(cdp, sid, "({pressed: __pressed, open: !document.getElementById('callout').hidden, id: _MR.data.id})")
            assert state == {"pressed": [], "open": True, "id": world_id}, (world_id, x, y, state)
            tapped += 1
    assert tapped >= 6, tapped
    print("Phone taps that kept their card:", tapped)


def check_faces(cdp, sid, settled):
    # The first sheet of a visit is measured and drawn in the faces of the
    # plate. The faces come late here, and the short limit on the wait is made
    # long, so that a busy machine gives the same answer.
    script = cdp.call("Page.addScriptToEvaluateOnNewDocument", {"source": """
        window.__faces = null;
        const later = window.setTimeout;
        window.setTimeout = (f, ms, ...a) => later(f, ms === 400 ? 9000 : ms, ...a);
        const fillText = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (...a) {
            if (!window.__faces && /Cartographer/.test(this.font)) window.__faces = [...document.fonts].map(f => f.status);
            return fillText.apply(this, a);
        };"""}, session_id=sid)["identifier"]
    eval_js(cdp, sid, "location.hash = '#malazan'")
    cdp.font_delay = 1
    cdp.call("Page.reload", {"ignoreCache": True}, session_id=sid)
    cdp.pump(0.3)
    settled("window.__faces")
    cdp.font_delay = 0
    faces = eval_js(cdp, sid, "__faces")
    cdp.call("Page.removeScriptToEvaluateOnNewDocument", {"identifier": script}, session_id=sid)
    assert len(faces) >= 2 and set(faces) == {"loaded"}, faces
    print("Faces at the first drawn name:", faces)


def run_canvas_svg_parity(shot_dir: Path | None = None):
    print("\n=== 2. Canvas2D vs SVG Visual Parity Check ===")
    # A high pixel correlation alone can miss a small but consequential change in wording.
    # Check each selected preset in both exports, including the words it must never show.
    diagrams = {
        "mrs-dalloway-mandala": ("six-pm-septimus-leap", ["The passenger is unnamed", "6:00 PM"], []),
        "mrs-dalloway-score": ("eleven-thirty-double-chime", ["Harcourt · p. 74", "St Margaret’s"], ["simultaneous"]),
        "ulysses-matrix": ("wandering-rocks-hub", ["19 SECTIONS IN READING ORDER", "APPROXIMATE WINDOW"], []),
        "babel-flow": ("market-separation-split", ["Missing trunk", "No transfer seen"], ["90%", "attrition"]),
        "gravitys-rainbow-phase": ("claim-validity-floor", ["EVIDENCE AND LIMITS", "Refused prediction"], ["swordholder"]),
        "moby-dick-hierarchy": ("boats-layer-pairs", ["BOAT PAIRINGS", "THREE EQUAL BOAT ASSIGNMENTS"], ["insurgencies"]),
        "name-of-the-rose-testimony": ("trace-poisoned-codex", ["PROVENANCE TRACE", "Adso’s Tablet"], []),
        "aegypt-forks": ("flip-fuel-pump-gate", ["HYPOTHETICAL BRANCH", "Diesel pumped"], []),
        "piranesi-concordance": ("density-rank-parts", ["79 scraps", "15 November 2012"], ["density", "/ 1k", "tokens"]),
        "suttree-concordance": ("exact-lexical-anchors", ["A drowned man is raised", "pp. 7–29"], ["density", "/ 1k", "tokens"]),
        "moby-dick-concordance": ("ch36-measured-zero", ["0 hits in 2,846 tok", "measured zero for exact"], []),
    }
    with tempfile.TemporaryDirectory(dir=REPO / ".scratch", prefix="parity-") as td:
        tdir = Path(td)
        html_path = tdir / "parity.html"
        parity_ids = [
            "middle-earth", "sun-eater", "ulysses", "babel", "divine-comedy", "expanse",
            "bas-lag-new-crobuzon", "rifters-abyss", "mrs-dalloway",
            "dark-genealogy", "solar-cycle-genealogy",
            "dark-timeline", "ulysses-timeline", "three-body-timeline",
            "broken-earth-timeline", "middle-earth-timeline", "malazan-timeline",
        ]
        subprocess.run(
            ["node", "tools/build.js", *parity_ids, *diagrams, "--vector-only", "--all-levels", "--out", str(html_path)],
            cwd=REPO,
            check=True,
        )
        # Also export world.svg for each chart mode & all 5 Timeline v2 archetypes
        svg_dir = tdir / "svgs"
        subprocess.run(
            ["node", "tools/export.js", str(svg_dir), *parity_ids, "--world-only", "--all-levels"],
            cwd=REPO,
            check=True,
        )

        with ChromiumCDP() as cdp:
            tid = cdp.call("Target.createTarget", {"url": "about:blank"})["targetId"]
            sid = cdp.call("Target.attachToTarget", {"targetId": tid, "flatten": True})["sessionId"]
            cdp.call("Page.enable", session_id=sid)
            cdp.call("Runtime.enable", session_id=sid)
            cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1400, "height": 960, "deviceScaleFactor": 1, "mobile": False}, session_id=sid)
            cdp.call("Page.navigate", {"url": html_path.resolve().as_uri()}, session_id=sid)
            cdp._wait_event("Page.loadEventFired", sid)
            time.sleep(0.6)

            cases = [
                ("middle-earth", "parchment", "parchment"),
                ("sun-eater", "parchment", "starlight"),
                ("ulysses", "parchment", "parchment"),
                ("babel", "parchment", "folio"),
                ("divine-comedy", "parchment", "folio"),
                ("expanse", "parchment", "starlight"),
                ("bas-lag-new-crobuzon", "parchment", "parchment"),
                ("rifters-abyss", "parchment", "folio"),
                ("mrs-dalloway", "parchment", "parchment"),
                ("dark-genealogy", "parchment", "pedigree"),
                ("dark-genealogy", "relief", "obsidian"),
                ("solar-cycle-genealogy", "relief", "obsidian"),
                ("dark-timeline", "parchment", "chronicle"),
                ("dark-timeline", "relief", "blueprint"),
                ("ulysses-timeline", "parchment", "chronicle"),
                ("three-body-timeline", "relief", "blueprint"),
                ("broken-earth-timeline", "parchment", "chronicle"),
                ("middle-earth-timeline", "parchment", "chronicle"),
                ("malazan-timeline", "relief", "blueprint"),
            ]
            cases.extend((wid, "parchment", "diagram") for wid in diagrams)
            for wid, style_id, folder in cases:
                preset, required, forbidden = diagrams.get(wid, (None, [], []))
                # Render Canvas2D plate + labels via AtlasCanvas.exportTiledPNG at 1400x960
                export = eval_js(cdp, sid, f"""(async () => {{
                    await document.fonts.ready;
                    const w = atlasData.worlds.find(x => x.id === {json.dumps(wid)});
                    const chart = w.geography?.chart || 'land';
                    const styles = atlasData.styles[chart];
                    const data = {{ ...w, styles, layout: w.layout || atlasData.layout, journeys: w.journeys || atlasData.journeys }};
                    const style = {json.dumps(style_id)};
                    const preset = {json.dumps(preset)};
                    const dynamicView = preset && w.geography.dynamic.presets.find(p => p.id === preset);
                    let svg = null, svgWords = [];
                    const canvasWords = [];
                    const proto = CanvasRenderingContext2D.prototype;
                    const fillText = proto.fillText;
                    if (preset) {{
                        if (!dynamicView) throw Error(w.id + " missing preset " + preset);
                        data.assets = _MR.shared;
                        const plate = Cartography.plate(data, style, {{ dynamicView }});
                        if (!plate.geom.meta.dynamicActive || plate.ground === Cartography.plate(data, style).ground)
                            throw Error(w.id + " did not render " + preset);
                        svg = Journeys.sheet(data, plate, Cartography.world, w.name, [], 1400);
                        const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
                        svgWords = Array.from(doc.querySelectorAll("text"), t => t.textContent);
                        proto.fillText = function(text, ...args) {{
                            canvasWords.push(text);
                            return fillText.call(this, text, ...args);
                        }};
                    }}
                    let res;
                    try {{
                        res = await AtlasCanvas.exportTiledPNG(data, style, {{
                            width: 1400, height: 960, labelScale: 1, dynamicView,
                            displayOpts: {{ allLevels: Boolean(w.geography?.allLevels) }},
                        }});
                    }} finally {{
                        if (preset) proto.fillText = fillText;
                    }}
                    const png = await new Promise((resolve, reject) => {{
                        const fr = new FileReader();
                        fr.onload = () => resolve(fr.result);
                        fr.onerror = () => reject(fr.error || new Error('FileReader failed'));
                        fr.readAsDataURL(res.blob);
                    }});
                    return {{ png, svg, canvasWords, svgWords }};
                }})()""", await_promise=True)
                canvas_img = Image.open(io.BytesIO(base64.b64decode(export["png"].split(",", 1)[1]))).convert("RGB")

                # Keep the CLI exports for the original cases. The selected states
                # use the reader's SVG export path with the same preset as Canvas.
                if preset:
                    for key in ("canvasWords", "svgWords"):
                        text = " ".join(export[key])
                        for term in required:
                            assert term in text, f"{wid}/{preset}: missing {term!r} in {key}"
                        for term in forbidden:
                            assert term.casefold() not in text.casefold(), f"{wid}/{preset}: unexpected {term!r} in {key}"
                    svg_path = svg_dir / f"{wid}-{preset}.svg"
                    svg_path.write_text(export["svg"], encoding="utf-8")
                else:
                    svg_path = svg_dir / wid / folder / "world.svg"
                svg_img = cdp.render_svg(svg_path, 1400, 960, tile_max=1400)

                a = np.asarray(canvas_img, dtype=np.float32)
                b = np.asarray(svg_img, dtype=np.float32)
                mad = float(np.abs(a - b).mean())
                # Structural correlation on luminance
                la = 0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2]
                lb = 0.299 * b[:, :, 0] + 0.587 * b[:, :, 1] + 0.114 * b[:, :, 2]
                corr = float(np.corrcoef(la.ravel(), lb.ravel())[0, 1])
                print(f"  Parity [{wid}/{folder}]: meanAbsDiff={mad:.2f}/255  lumaCorr={corr:.4f}")
                if shot_dir:
                    canvas_img.save(shot_dir / f"parity-{wid}-canvas.png")
                    svg_img.save(shot_dir / f"parity-{wid}-svg.png")
                assert mad < 22.0 and corr > 0.78, f"Canvas/SVG visual divergence too high for {wid}: MAD={mad:.2f}, corr={corr:.4f}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, help="Full site directory (defaults to a temporary vector-only build)")
    parser.add_argument("--canvas", action="store_true", help="Only compare the canvas with the exports, which needs no site")
    parser.add_argument("--shots", type=Path, help="Optional directory to save verification PNGs")
    args = parser.parse_args()
    if args.site is not None and not (args.site / "index.html").is_file():
        parser.error("Expected a site containing index.html")
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    (REPO / ".scratch").mkdir(exist_ok=True)
    if args.canvas:
        pass
    elif args.site is not None:
        run_site_checks(args.site, args.shots)
    else:
        with tempfile.TemporaryDirectory(dir=REPO / ".scratch", prefix="cdp-site-") as td:
            site_dir = Path(td) / "site"
            subprocess.run(["node", "tools/build.js", "--vector-only", "--site", str(site_dir)], cwd=REPO, check=True)
            run_site_checks(site_dir, args.shots)
    run_canvas_svg_parity(args.shots)
    print("\nALL LIVE CHROMIUM CDP & CANVAS/SVG PARITY CHECKS PASSED.")


if __name__ == "__main__":
    main()
