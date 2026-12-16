"""Use Chromium to exercise the private reading at desktop and phone widths."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from world import ChromiumCDP


def check(browser, width):
    target = browser.call("Target.createTarget", {"url": "about:blank"})["targetId"]
    session = browser.call("Target.attachToTarget", {"targetId": target, "flatten": True})["sessionId"]
    browser.call("Page.enable", {}, session)
    browser.call("Emulation.setDeviceMetricsOverride", {
        "width": width, "height": 850, "deviceScaleFactor": 1, "mobile": width < 720,
    }, session)
    browser.call("Emulation.setEmulatedMedia", {
        "features": [{"name": "prefers-reduced-motion", "value": "reduce"}]
    }, session)
    browser.call("Page.navigate", {"url": (ROOT / "docs/the-door.html").as_uri() + "#keyhole"}, session)
    browser._wait_event("Page.loadEventFired", session)

    def run(js):
        return browser._eval(session, js)

    def key(name):
        for kind in ("keyDown", "keyUp"):
            browser.call("Input.dispatchKeyEvent", {"type": kind, "key": name, "code": name,
                         "text": "\r" if name == "Enter" and kind == "keyDown" else "",
                         "windowsVirtualKeyCode": {"Enter": 13, "Escape": 27}[name]}, session)

    assert run("cursor.value") == "17"
    assert run("document.querySelector('.door span').textContent") == "←"
    run("document.querySelector('#next').click()")
    assert run("location.hash") == "#answer"
    assert run("document.querySelector('.door span').textContent") == "→"
    run("choices[1].click(); document.querySelector('#read').focus()")
    key("Enter")
    assert run("document.activeElement.id") == "passageTitle"
    assert run("document.querySelector('#friend').textContent.includes('Richard in')")
    assert run("document.querySelector('#pronoun').textContent") == "her"
    run("document.fonts.ready.then(()=>DoorPassage.open(18))")
    assert run("document.querySelector('#excerpt').textContent.length > 0")
    assert run("document.documentElement.scrollWidth <= innerWidth")
    assert run("DoorPassage.resolve(location.hash).mark") == "#answer"
    browser.call("Page.reload", {}, session)
    browser._wait_event("Page.loadEventFired", session)
    assert run("document.activeElement.id") == "passageTitle"
    assert run("choices[1].getAttribute('aria-pressed')") == "true"
    run("document.querySelector('#after').click()")
    assert run("!document.querySelector('#seasons').hidden")
    assert run("!document.querySelector('#excerpt').textContent")
    assert run("!document.querySelector('#rightText').textContent.includes('summer')")
    run("new Promise(resolve=>{addEventListener('popstate',()=>resolve(true),{once:true});history.back()})")
    assert run("cursor.value") == "18"
    key("Escape")
    assert run("document.activeElement.id") == "read"
    assert run("location.hash") == "#answer"
    assert run("document.querySelector('#passage').hidden")
    run("document.querySelector('#read').click()")
    run("""(async()=>{
      const input = document.querySelector('#sourceFile')
      const transfer = new DataTransfer()
      transfer.items.add(new File(['<p>Different.</p>'],'changed.html'))
      input.files = transfer.files
      await input.onchange({target:input})
    })()""")
    assert run("document.querySelector('#status').textContent.includes('differs')")
    assert run("!document.querySelector('#excerpt').textContent")
    assert run("document.querySelector('#locator').textContent.includes('647')")
    browser.call("Target.closeTarget", {"targetId": target})
    print("Passage reader passed at", width)


if __name__ == "__main__":
    with ChromiumCDP() as chromium:
        for viewport in (1250, 360):
            check(chromium, viewport)
