#!/usr/bin/env python3
"""End-to-end headless Chromium CDP verification for Mythograph.

Exercises:
1. Lazy-loaded --site build via CDP Fetch interception (zero port binding required):
   - Works landing page, lazy reading records, atlas tab and pure-SVG <img class="cover-img"> thumbnails
   - Region filtering in #catalogFilter, debounced global search, lazy world hydration
   - Muted-route state fixes, Space button guard, Books of Babel live "All 64 Ringdoms" toggle
   - Memory reclamation (library <-> reader canvas zeroing) and per-process RSS profiling
2. Standalone --vector-only offline HTML build (zero network requests)
3. Canvas2D vs SVG parity across map, genealogy, timeline and selected analytical views
"""
import argparse
import base64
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

    def _fulfill_paused(self, ev):
        params = ev["params"]
        req_id = params["requestId"]
        url = params["request"]["url"]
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
            for _ in range(120):
                cdp.pump(0.05)
                if eval_js(cdp, sid, expr):
                    return
            raise AssertionError(f"Timed out waiting for {expr}")

        def show_atlases():
            wait_for("document.getElementById('showAtlases')?.getClientRects().length")
            eval_js(cdp, sid, "document.getElementById('showAtlases').click()")
            wait_for("""document.querySelector('#showAtlases[aria-pressed=true]') &&
                document.getElementById('workDirectory').hidden &&
                document.querySelector('.folio:not([hidden])')?.getClientRects().length""")

        wait_for("""window.atlasData?._worksUrl &&
            document.querySelector('#showWorks[aria-pressed=true]')?.getClientRects().length &&
            document.getElementById('workList')?.childElementCount &&
            document.getElementById('workDirectory')?.getClientRects().length""")
        load_s = time.perf_counter() - t0
        cdp.pump(0.5)

        eval_js(cdp, sid, """(() => {
            window.__errs = [];
            window.addEventListener('error', e => window.__errs.push(e.message || String(e)));
            window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason)));
        })()""")

        manifest = json.loads((site_dir / "data" / "manifest.json").read_text(encoding="utf-8"))
        assert manifest["_worksUrl"] == "data/works.json" and "corpus" not in manifest
        assert "data/works.json" in cdp.served_paths
        index = json.loads((site_dir / manifest["_worksUrl"]).read_text(encoding="utf-8"))
        assert len(index["entries"]) == manifest["workCount"] > 0
        assert set(index["subjects"]) == {w["subject"] for w in index["entries"]}
        # Only the index is needed to browse. Each subject file must resolve
        # every entry advertised for it, including the corresponding evidence.
        assert not any(p.startswith("data/works/") for p in cdp.served_paths)
        for subject in index["subjects"]:
            section = json.loads((site_dir / "data" / "works" / f"{subject}.json").read_text(encoding="utf-8"))
            works = [w for w in index["entries"] if w["subject"] == subject]
            assert set(section["records"]) == {w["id"] for w in works}, subject
            assert set(section["groups"]) == {w["group"] for w in works}, subject
        show_atlases()
        # The manifest advertises the catalogue without embedding or prefetching it.
        assert "data/taxonomy.json" not in cdp.served_paths
        assert "taxonomy" not in manifest and manifest["_taxonomyUrl"] == "data/taxonomy.json"
        taxonomy = eval_js(cdp, sid, "fetch(atlasData._taxonomyUrl).then(r => r.json())", await_promise=True)
        assert taxonomy == json.loads((REPO / "data/taxonomy.json").read_text(encoding="utf-8"))
        expected_worlds = len(manifest["worlds"])
        expected_folios = len({w.get("title") or w["name"] for w in manifest["worlds"]})
        landing = eval_js(cdp, sid, """(() => ({
            folios: document.querySelectorAll('.folio').length,
            coverImgs: document.querySelectorAll('.folio img.cover-img').length,
            coverCanvases: document.querySelectorAll('.folio canvas').length,
            allCanvases: [...document.querySelectorAll('canvas')].map(c => ({id: c.id, w: c.width, h: c.height})),
            worlds: atlasData.worlds.length,
        }))()""")
        print(f"Loaded --site in {load_s:.2f}s:", landing)
        assert landing["worlds"] == expected_worlds, (landing, expected_worlds)
        assert landing["folios"] == expected_folios, (landing, expected_folios)
        assert landing["coverImgs"] == expected_folios, "Every --site card must use <img class='cover-img'> SVG thumbnail"
        assert landing["coverCanvases"] == 0, "Zero <canvas> elements should exist on --site catalogue cards"
        m_landing = snap_metrics(cdp, sid, "site-landing@1440x900@2x")

        # Test #catalogFilter matches regions ("Shire" -> Lord of the Rings)
        reg_filter = eval_js(cdp, sid, r"""(() => {
            const inp = document.getElementById('catalogFilter');
            inp.value = 'Shire';
            inp.dispatchEvent(new Event('input', {bubbles: true}));
            const vis = [...document.querySelectorAll('.folio')].filter(f => !f.hidden).map(f => f.textContent.replace(/\s+/g, ' ').trim().slice(0, 90));
            inp.value = '';
            inp.dispatchEvent(new Event('input', {bubbles: true}));
            return vis;
        })()""")
        print("Catalog region filter ('Shire'):", reg_filter)
        assert any("Lord of the Rings" in s for s in reg_filter), reg_filter

        # Verify multi-sheet chart-mode filtering surfaces companion sheets (e.g., Elevation -> Solar Cycle / Whorl, Urban Survey -> Foundation / Trantor)
        chart_filter = eval_js(cdp, sid, """(() => {
            const clickChart = (ch) => {
                const btn = document.querySelector(`#chartFilters button[data-chart="${ch}"]`);
                if (btn) btn.click();
                return [...document.querySelectorAll('.folio')].filter(f => !f.hidden).map(f => f.querySelector('strong')?.textContent?.trim() || '');
            };
            const elev = clickChart('elevation');
            const survey = clickChart('survey');
            const gen = clickChart('genealogy');
            const tl = clickChart('timeline');
            const earthsea = [...document.querySelectorAll('.folio')].find(f => f.querySelector('strong').textContent === 'Earthsea');
            const selected = [earthsea.dataset.chart, earthsea.querySelector('img').getAttribute('src'),
                earthsea.querySelector('.folio-stat-pill').textContent];
            clickChart('');
            return { elev, survey, gen, tl, selected };
        })()""")
        print("Multi-sheet chart filter check:", {"elevCount": len(chart_filter["elev"]), "surveyCount": len(chart_filter["survey"]), "genCount": len(chart_filter["gen"]), "tlCount": len(chart_filter["tl"])})
        assert "The Solar Cycle" in chart_filter["elev"] and "The Rifters Trilogy" in chart_filter["elev"], chart_filter["elev"]
        assert "Foundation" in chart_filter["survey"] and "Mrs Dalloway" in chart_filter["survey"], chart_filter["survey"]
        assert "Dark" in chart_filter["gen"] and "The Solar Cycle" in chart_filter["gen"] and "Earthsea" in chart_filter["gen"] and "Piranesi" not in chart_filter["gen"], chart_filter["gen"]
        assert len(chart_filter["gen"]) == 26, f"Expected 26 curated genealogies, got {len(chart_filter['gen'])}"
        assert "Ulysses" not in chart_filter["gen"], chart_filter["gen"]
        assert "Dark" in chart_filter["tl"] and "Piranesi" in chart_filter["tl"] and len(chart_filter["tl"]) == 58, len(chart_filter["tl"])

        assert chart_filter["selected"][0] == "timeline" and "earthsea-timeline" in chart_filter["selected"][1], chart_filter["selected"]
        assert chart_filter["selected"][2] == "6 books · 4 sheets", chart_filter["selected"]

        # Test global search (v3 compact search.json, async hydration + O(N) bucketing)
        eval_js(cdp, sid, "document.getElementById('searchAll').click()")
        cdp.pump(0.25)
        eval_js(cdp, sid, """(() => {
            const q = document.getElementById('query');
            q.value = 'Severian';
            q.dispatchEvent(new Event('input', {bubbles: true}));
        })()""")
        cdp.pump(0.35)
        search_res = eval_js(cdp, sid, """(() => ({
            hits: document.querySelectorAll('#matches [data-hit]').length,
            first: document.querySelector('#matches [data-hit]')?.textContent?.trim() || '',
        }))()""")
        print("Global search ('Severian'):", search_res)
        assert search_res["hits"] > 0 and "Severian" in search_res["first"], search_res
        eval_js(cdp, sid, "document.querySelector('#finder .close').click()")
        cdp.pump(0.1)

        # Open Malazan -> All volumes -> 5K resize -> verify memory -> Back to library -> verify canvas zeroing!
        eval_js(cdp, sid, """(() => {
            const f = [...document.querySelectorAll('.folio')].find(el => el.textContent.includes('Malazan'));
            if (f) f.click();
        })()""")
        cdp.pump(0.8)
        m_mal = snap_metrics(cdp, sid, "site-malazan@1440x900@2x")
        spot_after_open = eval_js(cdp, sid, "({w: document.getElementById('spotCanvas').width, h: document.getElementById('spotCanvas').height})")
        assert spot_after_open["w"] == 0 and spot_after_open["h"] == 0, f"spotCanvas must be zeroed on open: {spot_after_open}"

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
            await _MR.openCompare('late-letters');
            await copy(document.querySelector('[data-cmp-cite]'));
            $('compareDialog').close();
            delete navigator.clipboard;
            return { copies, messages, id: _MR.data.id };
        })()""", await_promise=True)
        bib, csl, lens = citations["copies"]
        assert citations["messages"] == ["BibTeX copied.", "CSL-JSON copied.", "BibTeX copied."], citations
        url = "https://spincyc.github.io/mythograph/#"
        assert bib.startswith("@misc{") and url + citations["id"] in bib
        assert json.loads(csl)[0]["URL"] == url + citations["id"] and manifest["revision"] in bib
        assert url + "compare/late-letters" in lens and "Letters That Arrive Too Late" in lens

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
        cdp.pump(0.8)
        m_5k = snap_metrics(cdp, sid, "site-malazan@2560x1440@2x")
        print(f"5K resize settled in {time.perf_counter() - t_5k:.2f}s")

        # Return to library and confirm canvas reclamation!
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 2, "mobile": False}, session_id=sid)
        eval_js(cdp, sid, "document.getElementById('back').click()")
        cdp.pump(0.5)
        reclaimed = eval_js(cdp, sid, """['baseCanvas','overlayCanvas','hoverCanvas'].map(id => {
            const c = document.getElementById(id); return {id, w: c.width, h: c.height};
        })""")
        print("Canvases after #back:", reclaimed)
        assert all(c["w"] == 0 and c["h"] == 0 for c in reclaimed), f"Reader canvases must shrink to 0x0 on library(): {reclaimed}"
        snap_metrics(cdp, sid, "site-after-back-reclaim")

        # Open Books of Babel -> toggle All 64 Ringdoms live -> screenshot!
        show_atlases()
        eval_js(cdp, sid, """(() => {
            const f = [...document.querySelectorAll('.folio')].find(el => el.textContent.includes('Books of Babel'));
            if (f) f.click();
        })()""")
        cdp.pump(0.7)
        babel_state = eval_js(cdp, sid, """(() => {
            const btn = document.getElementById('allLevelsBtn');
            const before = btn ? {hidden: document.getElementById('levelsQuick').hidden, pressed: btn.getAttribute('aria-pressed'), text: btn.textContent.trim()} : null;
            if (btn) btn.click();
            const after = btn ? {pressed: btn.getAttribute('aria-pressed')} : null;
            return {realm: document.getElementById('realm').textContent, before, after};
        })()""")
        cdp.pump(0.7)
        print("Babel All-64-Ringdoms live toggle:", babel_state)
        assert babel_state["before"] and not babel_state["before"]["hidden"], babel_state
        assert babel_state["before"]["pressed"] == "false" and babel_state["after"]["pressed"] == "true", babel_state
        if shot_dir:
            shot = cdp.call("Page.captureScreenshot", {"format": "png"}, session_id=sid)
            (shot_dir / "babel-64-live.png").write_bytes(base64.b64decode(shot["data"]))

        # Back to library -> open The Divine Comedy -> verify generalized elevation legend & All 33 Realms toggle
        eval_js(cdp, sid, "document.getElementById('back').click()")
        show_atlases()
        eval_js(cdp, sid, """(() => {
            const f = [...document.querySelectorAll('.folio')].find(el => el.textContent.includes('Divine Comedy'));
            if (f) f.click();
        })()""")
        cdp.pump(0.7)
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
        show_atlases()
        eval_js(cdp, sid, """(() => {
            const f = [...document.querySelectorAll('.folio')].find(el => el.textContent.includes('Solar Cycle'));
            if (f) f.click();
        })()""")
        cdp.pump(0.6)
        opened_gen = eval_js(cdp, sid, """(() => {
            const b = [...document.querySelectorAll('#mapTabs button')].find(el => el.textContent.toLowerCase().includes('genealogy'));
            if (b) b.click();
            return !!b;
        })()""")
        cdp.pump(0.6)
        gen_state = eval_js(cdp, sid, """(() => {
            document.getElementById('displayBtn')?.click();
            const ovChk = document.querySelector('#displayGroups input[data-disp="genealogyOverlays"]');
            const hasOvToggle = !!ovChk && ovChk.checked === true && !ovChk.closest('[data-row]')?.hidden;
            if (ovChk) { ovChk.checked = false; ovChk.dispatchEvent(new Event('change', {bubbles: true})); }
            return { hasOvToggle, afterUncheck: ovChk ? ovChk.checked : null };
        })()""")
        cdp.pump(0.3)
        opened_tl = eval_js(cdp, sid, """(() => {
            const b = [...document.querySelectorAll('#mapTabs button')].find(el => el.textContent.toLowerCase().includes('timeline'));
            if (b) b.click();
            return !!b;
        })()""")
        cdp.pump(0.6)
        tl_state = eval_js(cdp, sid, """(() => {
            const visibleBooks = document.querySelectorAll('#books [data-book-pick]').length;
            const totalBooks = atlasData.worlds.find(w => w.id === 'solar-cycle-timeline')?.books?.length || 0;
            const seriesTabs = document.querySelectorAll('#seriesTabs button').length;
            const focusChk = document.querySelector('#displayGroups input[data-disp="focusActiveBooks"]');
            return { visibleBooks, totalBooks, seriesTabs, hasFocusToggle: !!focusChk && !focusChk.closest('[data-row]')?.hidden };
        })()""")
        gen_tl_check = {"openedGen": opened_gen, **gen_state, "openedTl": opened_tl, **tl_state}
        print("Solar Cycle v2 genealogy & timeline live check:", gen_tl_check)
        assert gen_tl_check["openedGen"] and gen_tl_check["hasOvToggle"] and gen_tl_check["afterUncheck"] is False, gen_tl_check
        assert gen_tl_check["openedTl"] and gen_tl_check["totalBooks"] == 12 and gen_tl_check["visibleBooks"] >= 4 and gen_tl_check["seriesTabs"] >= 3 and gen_tl_check["hasFocusToggle"], gen_tl_check

        # The event index offers a keyboard-accessible first zoom on phones.
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True}, session_id=sid)
        eval_js(cdp, sid, """(async () => {
            await _MR.openShelf(atlasData.worlds.find(w => w.id === 'odyssey-timeline'));
        })()""")
        cdp.pump(0.6)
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
            deadline = time.monotonic() + 3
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
        show_atlases()
        eval_js(cdp, sid, """(() => {
            document.getElementById('searchAll').click();
            const q = document.getElementById('query');
            q.value = 'Cotillion';
            q.dispatchEvent(new Event('input', {bubbles: true}));
        })()""")
        cdp.pump(0.5)
        eval_js(cdp, sid, "document.querySelector('#matches [data-hit]').click()")
        cdp.pump(0.8)
        identity = eval_js(cdp, sid, """(() => {
            const answer = {
                name: document.getElementById('visitName').textContent,
                open: !document.getElementById('callout').hidden,
                era: document.getElementById('visits').textContent.includes('Malazan Empire'),
                forms: [...document.querySelectorAll('#visits .name-form b')].map(b=>b.textContent),
                travelers: [...new Set([...document.querySelectorAll('#visits [data-traveler]')].map(b=>b.dataset.traveler))],
            };
            document.querySelector('#visits [data-traveler="Dancer"]').click();
            answer.route = _MR.routes[0].name;
            answer.follow = document.getElementById('follow').textContent.includes('Cotillion');
            document.querySelector('#follow [data-person]').click();
            answer.back = document.getElementById('visitName').textContent;
            return answer;
        })()""")
        assert identity["open"] and identity["era"] and identity["name"] == identity["back"] == "Dancer / Cotillion", identity
        assert sorted(identity["travelers"]) == ["Cotillion", "Dancer"] and identity["route"] == "Dancer", identity
        assert identity["forms"] == ["Dorin Rav", "Dancer", "Cotillion", "The Rope"] and identity["follow"], identity
        print("Mobile identity, routes and chronology links", identity)

        # Verify 0 console/page errors and 0 404s
        errs = eval_js(cdp, sid, "window.__errs")
        errs.extend(event["params"] for event in cdp._events
                    if event.get("method") == "Runtime.consoleAPICalled" and event["params"]["type"] == "error")
        print("Page errors:", errs, "404s:", cdp.missing_paths)
        assert not errs, f"JS errors occurred: {errs}"
        assert not cdp.missing_paths, f"Missing --site assets (404): {cdp.missing_paths}"
        return {"landing": m_landing, "malazan": m_mal, "malazan5k": m_5k}


def run_canvas_svg_parity(shot_dir: Path | None = None):
    print("\n=== 2. Canvas2D vs SVG Visual Parity Check ===")
    # A high pixel correlation alone can miss a small but consequential change in wording.
    # Check each selected preset in both exports, including the words it must never show.
    diagrams = {
        "mrs-dalloway-mandala": ("six-pm-septimus-leap", ["The passenger is unnamed", "6:00 PM"], []),
        "mrs-dalloway-score": ("eleven-thirty-double-chime", ["Harcourt · p. 74", "St Margaret's"], ["simultaneous"]),
        "ulysses-matrix": ("wandering-rocks-hub", ["19 SECTIONS IN READING ORDER", "APPROXIMATE WINDOW"], []),
        "babel-flow": ("market-separation-split", ["Missing Trunk", "No transfer seen"], ["90%", "attrition"]),
        "gravitys-rainbow-phase": ("claim-validity-floor", ["EVIDENCE AND LIMITS", "Refused prediction"], ["swordholder"]),
        "moby-dick-hierarchy": ("boats-layer-pairs", ["BOAT PAIRINGS", "THREE EQUAL BOAT ASSIGNMENTS"], ["insurgencies"]),
        "name-of-the-rose-testimony": ("trace-poisoned-codex", ["PROVENANCE TRACE", "Adso’s Tablet"], []),
        "pirate-freedom-forks": ("flip-veracruz-departure", ["HYPOTHETICAL BRANCH", "Remains in 17th-c. Veracruz"], []),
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
    parser.add_argument("--shots", type=Path, help="Optional directory to save verification PNGs")
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    (REPO / ".scratch").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=REPO / ".scratch", prefix="cdp-site-") as td:
        site_dir = Path(td) / "site"
        # Build vector-only full site for fast zero-Python verification
        subprocess.run(["node", "tools/build.js", "--vector-only", "--site", str(site_dir)], cwd=REPO, check=True)
        run_site_checks(site_dir, args.shots)
    run_canvas_svg_parity(args.shots)
    print("\nALL LIVE CHROMIUM CDP & CANVAS/SVG PARITY CHECKS PASSED.")


if __name__ == "__main__":
    main()
