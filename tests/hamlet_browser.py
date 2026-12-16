"""Exercise the private Hamlet reading directly from disk, without an atlas build."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from world import ChromiumCDP


def check(chrome, width):
    target = chrome.call("Target.createTarget", {"url": "about:blank"})["targetId"]
    session = chrome.call("Target.attachToTarget", {"targetId": target, "flatten": True})["sessionId"]

    def call(method, **params):
        return chrome.call(method, params, session)

    def evaluate(expression):
        return chrome._eval(session, expression)

    def enter():
        for event in ("keyDown", "keyUp"):
            call("Input.dispatchKeyEvent", type=event, key="Enter", code="Enter", text="\r" if event == "keyDown" else "", windowsVirtualKeyCode=13)

    try:
        call("Page.enable")
        call("Runtime.enable")
        call("Emulation.setDeviceMetricsOverride", width=width, height=844, deviceScaleFactor=1, mobile=width < 500)
        call("Page.navigate", url=(ROOT / "docs/hamlet.html").as_uri())
        chrome._wait_event("Page.loadEventFired", session)
        assert evaluate("""(async () => {
          await document.fonts.ready;
          const $ = selector => document.querySelector(selector);
          const buttons = selector => [...document.querySelectorAll(selector)];
          const check = (ok, why) => { if (!ok) throw Error(why); };
          window.changing = () => {
            window.ready = new Promise((resolve,reject) => {
              addEventListener("hashchange", () => resolve(true), {once:true});
              setTimeout(() => reject(Error("No cue change")), 2000);
            });
          };
          const open = async button => {
            changing();
            button.click();
            await ready;
          };
          const cues = buttons("tbody button"), witnesses = buttons("th button");
          const reading = () => $("article").innerText;
          check(cues.length === 10 && witnesses.length === 3, "cue list");
          check(!$("#readings").hidden && $("#readings").children.length === 2, "both readings");
          const lines = ["1.5.42","2.2.623","3.2.85","3.2.145","3.2.268","3.2.286",
                         "3.2.291","3.3.40","3.3.76","3.4.150"];
          for (const [i,button] of cues.entries()) {
            await open(button);
            check($("#passage").hash === "#line-" + lines[i], lines[i]);
            check(button.getAttribute("aria-pressed") === "true", "selection");
            check(document.documentElement.scrollWidth <= innerWidth, "page width");
            check(!$("#readings").hidden === (i === 6), "interruption only");
          }
          check($("#next").disabled, "last cue");
          check($("[data-pair=start]").textContent.includes("Silent mime") &&
                $("[data-pair=end]").textContent.includes("Spoken play"), "pair");
          await open(cues[7]);
          check(/admits killing his brother/.test(reading()) &&
                /method and the Ghost’s identity open/.test(reading()), "limited admission");
          const stage = $("#cast").innerHTML;
          const columns = () => witnesses.map(b => b.getBoundingClientRect().x).join();
          const before = columns();
          for (const button of witnesses.slice(0,2)) {
            await open(button);
            check(!/admits killing|fratricide/.test(reading()), "leaked admission");
            check($("#access").textContent.includes("No access shown"), "absent observer");
            check(columns() === before && $("#cast").innerHTML === stage, "fixed stage and columns");
            check($("#passage").hash === "#line-3.3.40", "same passage");
          }
          if (innerWidth < 500) {
            check(document.activeElement === $("#witness"), "mobile handoff");
            changing();
            $("#witness").selectedIndex = 0;
            $("#witness").dispatchEvent(new Event("change"));
            await ready;
          } else await open(witnesses[0]);
          check(location.hash === "#3.3.40/Hamlet", "witness link");
          check($("#othello").textContent.includes("○?") &&
                /Othello sees the laughter/.test($("#othello").textContent), "Othello 4.1");
          $("#next").focus();
          return true;
        })()""")
        evaluate("changing()")
        enter()
        assert evaluate("ready")
        assert evaluate('document.querySelector("#access").textContent') == "Hamlet · Sees"
        assert evaluate("location.hash") == "#3.3.76/Hamlet"
        evaluate("changing(); history.back()")
        assert evaluate("ready")
        assert evaluate("location.hash") == "#3.3.40/Hamlet"
        assert evaluate('document.querySelector("#access").textContent') == "Hamlet · No access shown"
        call("Emulation.setEmulatedMedia", media="print")
        assert evaluate('document.querySelector("#witness").offsetWidth === 0 && document.querySelector("table").offsetWidth > 0')
        assert call("Page.printToPDF", printBackground=True)["data"].startswith("JVBER")
    finally:
        chrome.call("Target.closeTarget", {"targetId": target})


if __name__ == "__main__":
    with ChromiumCDP() as browser:
        for viewport in (1250, 390, 320):
            check(browser, viewport)
            print(f"Hamlet passed at {viewport}px.")
