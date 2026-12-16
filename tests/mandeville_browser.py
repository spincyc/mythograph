"""Run the private Mandeville study from disk, without the atlas or a server."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from world import ChromiumCDP

url = (ROOT / "docs/mandeville.html").as_uri()
record = json.loads((ROOT / "research/expansion-v5/mandeville.json").read_text())
ways, _, valley = record["plates"]
anchors = {item["id"]: item for item in record["anchors"]}


def exercise(browser, width):
    target = browser.call("Target.createTarget", {"url": "about:blank"})["targetId"]
    session = browser.call("Target.attachToTarget", {"targetId": target, "flatten": True})["sessionId"]

    def call(method, **args):
        return browser.call(method, args, session)

    def evaluate(js):
        return browser._eval(session, js)

    def open_page(address):
        call("Page.navigate", url=address)
        browser._wait_event("Page.loadEventFired", session)
        evaluate("document.fonts.ready.then(() => true)")

    def click(selector):
        evaluate(f'document.querySelector({json.dumps(selector)}).click()')
        assert evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (width, selector)

    def visible(selector):
        return evaluate(f'document.querySelector({json.dumps(selector)}).checkVisibility()')

    def selected():
        return evaluate("document.querySelector('#route [aria-pressed=true]').textContent")

    def check_lines(key):
        lo, hi = anchors[key]["lines"]
        assert f"{lo}–{hi}" in evaluate(f'document.getElementById("{key}").textContent'), key

    try:
        call("Page.enable")
        call("Runtime.enable")
        call("Emulation.setDeviceMetricsOverride", width=width, height=900, deviceScaleFactor=1, mobile=False)
        open_page(url)
        assert selected() == "Mount Joy"
        assert visible("#view")
        evaluate('document.querySelector("[data-joy=name]").focus()')
        for event in ("keyDown", "keyUp"):
            call("Input.dispatchKeyEvent", type=event, key=" ", code="Space", windowsVirtualKeyCode=32)
        assert visible("#name") and not visible("#view")
        assert selected() == "Mount Joy"
        assert evaluate("document.activeElement.dataset.joy") == "name"

        for key, miles in record["disputes"][0]["readings"]:
            click(f"[data-jaffa={key}]")
            check_lines(key)
            assert visible("#" + key)
            assert str(miles) in evaluate('document.querySelector("[data-jaffa][aria-pressed=true]").textContent')
            assert selected() == "Mount Joy"
        saved = evaluate("location.href")
        click('[data-stop="5"]')
        assert visible("#name") and visible("#view") and selected() == "Mount Joy"
        click('[data-stop="1"]')
        assert visible("#radius") and visible("#haven") and selected() == "Jaffa"
        for key, expected in zip(ways["routeKeys"], ways["routes"]):
            click(f"[data-route={key}]")
            assert evaluate("Array.from(document.querySelectorAll('#route button'), b => b.textContent)") == expected
            assert visible("#haven")
            click(f'[data-stop="{len(expected) - 1}"]')
            assert selected() == "Jerusalem"
        click("[data-sheet=dates]")
        for key in ("depart", "finish", "language", "compiler"):
            assert visible("#" + key)
            check_lines(key)
        assert evaluate("Array.from(document.querySelectorAll('.big'), e => e.textContent)") == ["1322", "1356"]
        click("[data-sheet=family]")
        assert "1924–1937" in evaluate("document.querySelector('#family').innerText")
        assert evaluate("Array.from(document.querySelectorAll('.sons strong'), e => e.textContent.toLowerCase())") == [
            row["end"] for row in record["links"] if row["relation"] == "mother" and row["start"] == "rachel"
        ]
        click("[data-return=hebron]")
        assert selected() == "Bethlehem"
        assert evaluate("document.activeElement.textContent") == "Bethlehem"
        click("[data-sheet=credit]")
        for key in ("stars", "oxen", "title", "garden", "rome", "vale", "illusion"):
            check_lines(key)
        click("[data-filter=self]")
        assert visible("#stars") and not visible("#oxen") and not visible("#garden")
        click("[data-filter=all]")
        assert visible("#oxen") and visible("#garden")
        for key in ("lost", "back"):
            click(f"[data-fate={key}]")
            assert visible("#" + key)
            people = valley["people"]
            assert evaluate("Array.from(document.querySelectorAll('.tally span'), item => parseInt(item.textContent))") == [
                people["inward"], people["outward"], sum(people["unaccounted"].values())
            ]
            assert "deaths is unknown" in evaluate("document.querySelector('#illusion').innerText")
        call("Emulation.setEmulatedMedia", media="print")
        assert all(visible("#" + key) for key in ("ways", "radius", "haven", "name", "view", "dates", "family", "credit"))
        call("Emulation.setEmulatedMedia", media="screen")
        open_page("about:blank")
        open_page(saved)
        assert selected() == "Mount Joy" and visible("#name") and visible("#haven")
        assert not evaluate("performance.getEntriesByType('resource').some(r => r.name.startsWith('http'))")
        print(f"Mandeville · {width}px passed")
    finally:
        browser.call("Target.closeTarget", {"targetId": target})


if __name__ == "__main__":
    with ChromiumCDP() as browser:
        for width in (320, 390, 1360):
            exercise(browser, width)
