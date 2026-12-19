"""Check collection browsing on a loopback site and in the standalone reader."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import tempfile
import threading

from offline_browser import ChromiumCDP, ROOT, Site, Tab, build


def check(tab, width):
    data = json.loads((ROOT / "data/taxonomy.json").read_text())
    tab.call("Emulation.setDeviceMetricsOverride", {
        "width": width, "height": 760, "deviceScaleFactor": 1, "mobile": False,
    })
    js = tab.js
    js("openTaxonomy.focus(); openTaxonomy.click()")
    tab.wait(f"document.getElementById('browseResults')?.children.length === {len(data['collections'])}")
    assert js("browseBody.scrollWidth === browseBody.clientWidth")
    assert js("Array.from(browseResults.querySelectorAll('[data-collection]'), b => b.dataset.collection)") == [
        c["id"] for c in data["collections"]
    ]
    js("""window.filterBy = (key, value) => {
        const input = browseFilters.elements.namedItem(key);
        input.value = value;
        input.dispatchEvent(new Event('input', {bubbles:true}));
    }""")
    js("filterBy('temporalGeometry', 'single-day')")
    assert js('browseResults.children.length') == 2
    js("filterBy('visualForms', 'mandala')")
    assert js('browseResults.querySelector("button").dataset.collection') == "mrs-dalloway"
    js("filterBy('era', 'ancient')")
    assert js('browseResults.children.length') == 0
    js("browseFilters.reset()")
    js("filterBy('query', 'aegypt')")
    assert js('browseResults.querySelector("button").dataset.collection') == "aegypt"

    # IDs such as solar-cycle are not route IDs. Exercise all such joins
    # without downloading each shelf, then open a real one and traverse Back.
    routes = js("""(async () => {
        const open = _MR.openReading;
        const routes = {};
        browseFilters.reset();
        await Promise.resolve();
        try {
            for (const button of browseResults.querySelectorAll("[data-collection]")) {
                _MR.openReading = async hash => { routes[button.dataset.collection] = hash; return false; };
                button.click();
            }
        } finally { _MR.openReading = open; }
        return routes;
    })()""")
    assert routes == {c["id"]: "#" + c["worldId"] for c in data["collections"]}
    js("""filterBy('era','twentieth');
        const solar = browseResults.querySelector('[data-collection="solar-cycle"]');
        solar.scrollIntoView({block:'center'});
        window.previousScroll = browseBody.scrollTop;
        solar.click()""")
    tab.wait('location.hash === "#urth" && !taxonomyDialog.open')
    js("history.back()")
    tab.wait("taxonomyDialog.open && document.activeElement.dataset.collection === 'solar-cycle'")
    assert js("browseFilters.elements.era.value === 'twentieth' && browseBody.scrollTop === previousScroll")

    js("browsePairs.click()")
    assert js("browseBody.scrollWidth === browseBody.clientWidth")
    pairs = js("""Array.from(browseResults.children, a => ({
        id:a.dataset.reading, claim:a.querySelector('p').textContent, evidence:a.querySelector('h4').textContent,
        works:Array.from(a.querySelectorAll('button'), b=>b.dataset.collection),
        sources:Array.from(a.querySelectorAll('a'), link=>[link.href,link.textContent])
    }))""")
    assert len(pairs) == 7
    for pair, expected in zip(pairs, data["heritageLinks"]):
        assert pair["id"] == expected["id"] and pair["claim"] == expected["claim"]
        assert expected["evidence"] in pair["evidence"].lower()
        assert pair["works"] == [expected["from"], expected["to"]]
        assert len(pair["sources"]) == 2
        for (url, caption), side in zip(pair["sources"], ["fromRef", "toRef"]):
            assert url == expected[side]["url"] and expected[side]["locator"] in caption
    js("browseNeighbor.value = 'divine-comedy'; browseNeighbor.onchange()")
    assert js('browseResults.children.length') == 3
    js("""browseResults.querySelector('[data-reading="heritage-penelope"] [data-collection="odyssey"]').click()""")
    tab.wait('location.hash === "#odyssey" && !taxonomyDialog.open')
    js("history.back()")
    tab.wait("taxonomyDialog.open && document.activeElement.closest('article')?.dataset.reading === 'heritage-penelope'")
    assert js("browseNeighbor.value === 'divine-comedy'")
    tab.call("Input.dispatchKeyEvent", {"type": "keyDown", "key": "Escape", "windowsVirtualKeyCode": 27})
    tab.wait("!taxonomyDialog.open")
    assert js("document.activeElement === openTaxonomy")
    tab.close()


def run():
    scratch = ROOT / ".scratch" / "offline"
    scratch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as folder:
        site = Path(folder)
        build(site)
        build(site / "examples", example=True)
        standalone = site / "atlas.html"
        subprocess.run(["node", "tools/build.js", "--vector-only", "--out", standalone], cwd=ROOT, check=True)
        with ChromiumCDP() as browser, ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=folder)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{server.server_port}/"
            try:
                custom = Tab(browser, base + "examples/")
                assert custom.js("openTaxonomy.hidden && !document.getElementById('taxonomyDialog')")
                custom.close()
                tab = Tab(browser, base)
                assert "/data/taxonomy.json" not in Site.requests
                check(tab, 1240)
                assert Site.requests.count("/data/taxonomy.json") == 1
                check(Tab(browser, standalone.as_uri()), 360)
            finally:
                server.shutdown()
    print("Taxonomy browser checks passed")


if __name__ == "__main__":
    run()
