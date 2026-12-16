"""Exercise the guided reader on the real lazy site and a narrow offline file."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import tempfile
import threading

from offline_browser import ChromiumCDP, ROOT, Site, Tab, build


def key(tab, name, code):
    for event in ("keyDown", "keyUp"):
        tab.call("Input.dispatchKeyEvent", {
            "type": event, "key": name, "code": name, "windowsVirtualKeyCode": code,
            "text": "\r" if name == "Enter" and event == "keyDown" else "",
        })


def check(tab, standalone):
    js = tab.js
    tab.call("Emulation.setDeviceMetricsOverride", {
        "width": 320 if standalone else 1280, "height": 720, "deviceScaleFactor": 1, "mobile": False,
    })
    js("openTours.focus()")
    key(tab, "Enter", 13)
    tab.wait("window.tourDialog?.open && !tourPlayer.hidden")
    assert js("tourDialog.scrollWidth === tourDialog.clientWidth")
    # All prompts are independent occurrences, including two visits to #odyssey.
    expected = json.loads((ROOT / "data/tours.json").read_text())["tours"]
    prompts = js("""Array.from(tourChoice.options, choice => {
        tourChoice.value = choice.value;
        tourChoice.dispatchEvent(new Event('change'));
        return Array.from(tourCursor.options, cursor => {
            tourCursor.value = cursor.value;
            tourCursor.dispatchEvent(new Event('change'));
            return [cursor.value, tourPrompt.textContent, tourCard.querySelector('a').textContent];
        });
    })""")
    assert prompts == [[[s["id"], s["prompt"], s["source"]["locator"]] for s in t["stops"]] for t in expected]
    js("tourChoice.value='t01'; tourChoice.dispatchEvent(new Event('change')); tourVisit.focus()")
    key(tab, "Enter", 13)
    tab.wait("!tourDialog.open && location.hash.startsWith('#odyssey-itinerary?') && !tourResume.hidden")
    assert js("document.activeElement.id") == "tourResume"
    key(tab, "Enter", 13)
    tab.wait("window.tourDialog?.open && tourCursor.value === 'r01'")
    for stop in expected[0]["stops"][1:5]:
        js("tourNext.click()")
        assert js("tourPrompt.textContent") == stop["prompt"]
        js("tourVisit.click()")
        tab.wait("!tourDialog.open && !tourResume.hidden")
        assert js("location.hash") == stop["deepLinkHash"]
        if stop["id"] == "r02":
            js("history.back()")
            tab.wait("tourDialog.open && tourCursor.value === 'r02'")
        else:
            js("tourResume.click()")
        assert js("tourCursor.value") == stop["id"]

    # Returning to the prompt leaves its sheet open. Opening it again
    # still needs a new history entry, even though the address is unchanged.
    js("tourVisit.click()")
    tab.wait("!tourDialog.open && !tourResume.hidden")
    js("history.back()")
    tab.wait("tourDialog.open && tourCursor.value === 'r05'")

    # Compare at the sleeping landing, follow its Acts card, then return twice.
    js("tourCompare.click()")
    tab.wait("window.compareDialog?.open && document.activeElement.dataset.cmpOpen === '3'")
    key(tab, "Enter", 13)
    if standalone:
        tab.wait("bibleDialog.open && bibleDialog.firstElementChild.contentDocument?.getElementById('reference')?.textContent === 'Acts 27:39'")
        js("bibleDialog.close()")
    else:
        tab.wait("document.getElementById('reference')?.textContent === 'Acts 27:39'")
        js("history.back()")
    tab.wait("window.compareDialog?.open && document.activeElement.dataset.cmpOpen === '3'")
    key(tab, "Escape", 27)
    tab.wait("!compareDialog.open && !tourResume.hidden")
    js("tourResume.click()")
    assert js("tourCursor.value === 'r05' && tourPrompt.textContent.includes('Phorcys')")
    js("tourCursor.value='r08'; tourCursor.dispatchEvent(new Event('change')); tourVisit.click()")
    if standalone:
        tab.wait("bibleDialog.open && bibleDialog.firstElementChild.contentDocument?.getElementById('reference')?.textContent === 'Acts 28:1'")
        js("bibleDialog.close()")
    else:
        tab.wait("document.getElementById('reference')?.textContent === 'Acts 28:1'")
        js("history.back()")
    tab.wait("window.tourDialog?.open && tourCursor.value === 'r08' && tourPrompt.textContent.includes('Melita')")

    # Thresholds guard source labels and actions too. Visiting cannot advance them.
    js("tourLimits.open=true; tourLimited.click()")
    assert js("!tourCard.textContent.includes('Melita') && !tourCard.querySelector('a, #tourVisit')")
    js("tourReveal.click()")
    assert js("tourPrompt.textContent.includes('Melita')")
    js("tourPrev.click();tourNext.click()")
    assert js("!document.getElementById('tourPrompt')")
    js("""const axis = tourAxes.querySelector('[data-tour-axis="engDRA.ACT"]');
          axis.value = '28'; axis.dispatchEvent(new Event("change",{bubbles:true}));""")
    assert js("tourPrompt.textContent.includes('Melita')")
    assert js("localStorage.getItem(MythographProgress.KEY) === null")
    js("tourStorage.open=true; tourSave.click();tourExport.click()")
    assert js("JSON.parse(tourRecord.value).cursor") == "r08"
    assert js("!/(completed|limited|policy|tour|r08)/.test(location.search + location.hash)")
    js("tourPrev.click(); tourPreview.click()")
    assert js("tourCursor.value === 'r07' && !tourAccept.hidden")
    js("tourAccept.click()")
    assert js("tourCursor.value") == "r08"
    for value in ["broken", "other edition"]:
        js("tourExport.click()")
        js("tourRecord.value = 'xx'" if value == "broken" else
           "tourRecord.value = JSON.stringify({...JSON.parse(tourRecord.value),revision:'0'.repeat(40)})")
        js("tourPreview.click()")
        assert js("tourAccept.hidden && tourCursor.value === 'r08' && tourMessage.textContent.includes('unchanged')")
    js("""const key = MythographProgress.KEY;
        localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key)),sequence:2}));
        tourPrev.click(); tourSave.click()""")
    assert js("tourMessage.textContent.includes('another tab') && tourCursor.value === 'r07'")
    assert js("JSON.parse(localStorage.getItem(MythographProgress.KEY)).cursor === 'r08'")
    js("tourClear.click()")
    assert js("localStorage.getItem(MythographProgress.KEY) === null && tourCursor.value === 'r07'")
    assert js("tourDialog.scrollWidth === tourDialog.clientWidth")
    tab.close()


def run():
    scratch = ROOT / ".scratch" / "flow"
    scratch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as folder:
        build(Path(folder))
        standalone = Path(folder) / "atlas.html"
        subprocess.run(["node", "tools/build.js", "--vector-only", "--out", standalone], cwd=ROOT, check=True)
        with ChromiumCDP() as browser, ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=folder)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                tab = Tab(browser, f"http://127.0.0.1:{server.server_port}/")
                assert "/data/tours.json" not in Site.requests
                check(tab, False)
                assert "/data/tours.json" in Site.requests
                check(Tab(browser, standalone.as_uri()), True)
            finally:
                server.shutdown()
    print("Guided tours browser checks passed")


if __name__ == "__main__":
    run()
