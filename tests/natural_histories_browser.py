"""Check the private field notes in Chromium without a local server."""
from pathlib import Path
import base64
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from world import ChromiumCDP


def check(browser, width):
    target = browser.call("Target.createTarget", {"url": "about:blank"})["targetId"]
    session = browser.call("Target.attachToTarget", {"targetId": target, "flatten": True})["sessionId"]

    def call(method, **params):
        return browser.call(method, params, session)

    def run(js):
        return browser._eval(session, js)

    def choose(study, index):
        selector = f"#{study} button:nth-child({index})"
        run(f"document.querySelector('{selector}').focus()")
        for kind in ("keyDown", "keyUp"):
            call("Input.dispatchKeyEvent", type=kind, key="Enter", code="Enter",
                 text="\r" if kind == "keyDown" else "", windowsVirtualKeyCode=13)
        assert run(f"document.activeElement.matches('{selector}[aria-pressed=true]')")
        assert run(f"""document.querySelectorAll('#{study} button[aria-pressed=true]').length""") == 1
        assert run("document.documentElement.scrollWidth <= innerWidth"), (width, study, index)
        return run(f"document.getElementById('{study}').innerText")

    call("Page.enable")
    call("Emulation.setDeviceMetricsOverride", width=width, height=850, deviceScaleFactor=1, mobile=width < 720)
    call("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "reduce"}])
    call("Page.navigate", url=(ROOT / "docs/natural-histories.html").as_uri() + "#evidence")
    browser._wait_event("Page.loadEventFired", session)
    run("document.fonts.ready.then(()=>true)")
    assert run("location.hash") == "#evidence"
    assert run("document.querySelectorAll('#evidence article').length") == 3
    assert run("Array.from(document.querySelectorAll('.cases figure'), f=> !!f.querySelector('a[href]')).every(Boolean)")
    assert run("Array.from(document.querySelectorAll('#species ol'), l=>l.children.length)") == [6, 5, 3]
    assert "line of the mouth" in choose("species", 2)
    assert "rank remains unresolved" in choose("species", 1)
    run("document.querySelector('#species details').open=true")
    assert "Quog Whale only by reputation" in run("document.querySelector('#species details').innerText")
    assert not run("Array.from(document.querySelectorAll('#species li'), li=>li.innerText).join('').includes('Quog')")
    run("document.querySelector('#species details').open=false")

    assert "successive bearers" in choose("evolution", 2)
    culture = choose("evolution", 3)
    assert "divine" in culture and "their own technology" in culture and "cultural transmission" in culture
    assert not run("document.querySelector('.loom').getClientRects().length")
    assert "30 to 40" in run("document.querySelector('.forecast').innerText")
    assert "30 to 40" not in run("document.querySelector('#evolution figure').innerText")
    population = choose("evolution", 1)
    assert "elapsed generation count is unknown" in population and "divine" not in population
    assert "Augray describes" in choose("biomes", 2)
    assert run("getComputedStyle(document.querySelector('.terrain .now')).display") == "none"
    assert "Remains of an old forest" in choose("biomes", 1)

    renewal = choose("cycle", 1)
    assert "500 years" in renewal and "1,461" not in renewal
    assert run("Array.from(document.querySelectorAll('.phases li'), li=>li.innerText)") == [
        "Ash & worm", "Living bird", "Flight"]
    father = choose("cycle", 2)
    assert "myrrh" in father and "1,461" in father and "Ash & worm" not in father
    fire = choose("encounter", 1)
    assert "Acts 28:1–3" in fire and "viper" in fire and "range remain unknown" in fire
    response = choose("encounter", 2)
    assert "Acts 28:4–6" in response and "prediction fails" in response and "range remain unknown" in response
    assert "photograph" in choose("change", 1)
    road = choose("change", 2)
    assert "road occupies" in road and "remains open" in road
    assert "1,461" in run("document.querySelector('#cycle').innerText"), "another case reset the comparison"

    if width > 900:
        call("Emulation.setEmulatedMedia", media="print")
        assert run("Array.from(document.querySelectorAll('.cases figure'), f=>f.offsetHeight>0).every(Boolean)")
        assert run("Array.from(document.querySelectorAll('button'), b=>b.offsetHeight===0).every(Boolean)")
        pdf = base64.b64decode(call("Page.printToPDF", printBackground=True)["data"])
        assert pdf.startswith(b"%PDF")
        pages = len(re.findall(rb"/Type\s*/Page\b", pdf))
        assert pages == 4, pages
    browser.call("Target.closeTarget", {"targetId": target})
    print("Natural histories passed at", width)


if __name__ == "__main__":
    with ChromiumCDP() as chromium:
        for viewport in (1250, 360, 320):
            check(chromium, viewport)
