"""Check the public site and its single-file edition: only the books of data/site.json, each sheet opens, old addresses say where they stand."""
import argparse
import json
import os
from pathlib import Path
import re
from shutil import which
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
GROUPS = json.loads((ROOT / "sources/registry.json").read_text(encoding="utf-8"))["groups"]
SITE = json.loads((ROOT / "data/site.json").read_text(encoding="utf-8"))
BOOKS = [GROUPS[b["group"]] for b in SITE["books"]]
SHEETS = {sheet for book in BOOKS for sheet in book["sheets"]}
LIMITED = [b for b in SITE["books"] if b.get("limited")]
# Marks in the lower half of the page, where the card opens under the finger.
LOW_MARKS = """() => {
    const g = _MR.getCurrentGeom(), low = [];
    const all = g?.nodeById?.size ? [...g.nodeById.values()].map(n => n.at) : g?.eventById?.size
        ? [...g.eventById.values()].map(e => e.at) : Object.values(_MR.data.places?.settlements || {});
    for (const at of all) {
        const x = _MR.viewLeft + _MR.x + at[0] * _MR.scale, y = _MR.viewTop + _MR.y + at[1] * _MR.scale;
        if (x > 12 && x < innerWidth - 12 && y > innerHeight * 0.55 && y < innerHeight - 60
            && document.elementFromPoint(x, y)?.closest('#viewport')) low.push([x, y]);
    }
    return low.slice(0, 2);
}"""


def check(browser, source, width):
    site, phone = source.is_dir(), width < 720
    print("Checking", "site" if site else "standalone", width, flush=True)
    errors, fetched = [], []

    def serve(route):
        url = urlsplit(route.request.url)
        if site and url.netloc == "mythograph.test":
            file = (source / unquote(url.path).lstrip("/")).resolve()
            if file.is_relative_to(source) and file.is_file():
                fetched.append(url.path)
                return route.fulfill(path=file)
        errors.append(route.request.url)
        route.abort()

    with browser.new_context(viewport={"width": width, "height": 844}, has_touch=phone,
                             reduced_motion="reduce", service_workers="block") as context:
        context.route("http*://**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.set_default_timeout(15000)
        base = "http://mythograph.test/index.html" if site else source.as_uri()
        cards, notice = page.locator("#shelves .holding"), page.locator("#libraryNotice")

        def visit(fragment):
            page.goto("about:blank")
            page.goto(base + fragment)

        def fits():
            wide = page.evaluate("[...document.querySelectorAll('html, #library, #shelves')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.tagName)")
            assert not wide, (page.url, wide)

        page.goto(base)
        expect(cards).to_have_count(len(BOOKS))
        assert sorted(page.locator("#shelves strong").all_text_contents()) == sorted(b["title"] for b in BOOKS)
        assert set(page.evaluate("atlasData.worlds.map(w => w.id)")) == SHEETS
        expect(page.locator(".limit-tag")).to_have_count(len(LIMITED))
        assert not re.search(r"full.text|certif", page.locator("#library").inner_text(), re.I)
        expect(page.locator("#libraryBar")).to_be_visible(visible=len(BOOKS) > 8)
        for part, button in (("bible", "#openScripture"), ("tours", "#openTours"), ("taxonomy", "#openTaxonomy")):
            expect(page.locator(button)).to_be_visible(visible=part in SITE.get("also", []))
        if site:
            image = page.locator("#shelves img").first
            expect(image).to_have_attribute("src", re.compile(r"^blob:"))
            assert image.evaluate("i => i.decode().then(() => i.naturalWidth > 100)")
            assert {p for p in fetched if p.startswith("/data/")} == {"/data/manifest.json"}, fetched
        fits()

        # An address of a book that is not here says so, and leaves a clean page behind.
        for old in ("#dune", "#dune/b:Dune", "#work/dune", "#bible/GEN/1:1", "#work/no-such-work"):
            visit(old)
            expect(notice, old).to_contain_text("is not on the site now")
            expect(page, old).to_have_url(re.compile(r"^[^#]*$"))
            expect(cards, old).to_have_count(len(BOOKS))
        fits()
        notice.locator("button").click()
        expect(notice).to_be_hidden()

        # A name from each book is found. A closed notice leaves the cursor in the filter of a library
        # of more than one screen, where a slash is only a letter.
        page.evaluate("document.activeElement.blur()")
        page.keyboard.press("/")
        for name in ("Tarrant", "Burt", "Goldwurm", "Disiri"):
            page.locator("#query").fill(name)
            expect(page.locator("#matches [data-hit]").first).to_contain_text(name)
        page.locator("#finder .close").click()

        # Every sheet opens and is drawn. On a phone, a tap leaves its card open.
        taps = {True: [], False: []}
        page.evaluate("""() => { window.__pressed = [];
            document.addEventListener('click', e => { if (!e.target.closest('#viewport')) __pressed.push(e.target.id || e.target.textContent); }, true); }""")
        for sheet in sorted(SHEETS):
            assert page.evaluate("id => _MR.openReading('#' + id)", sheet) is not False, sheet
            page.wait_for_function("id => _MR.data?.id === id && document.getElementById('baseCanvas').width > 100", arg=sheet)
            page.evaluate("() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
            drawn = page.evaluate("""() => { const c = document.getElementById('baseCanvas');
                const at = c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data; return at[3]; }""")
            assert drawn, sheet + " is blank"
            for x, y in page.evaluate(LOW_MARKS) if phone else []:
                page.evaluate("() => { window.__pressed = []; }")
                page.touchscreen.tap(x, y)
                page.wait_for_timeout(350)
                state = page.evaluate("({ pressed: window.__pressed, open: !document.getElementById('callout').hidden, id: _MR.data.id })")
                assert state["id"] == sheet and not state["pressed"], (sheet, x, y, state)
                taps[state["open"]].append(sheet)
                page.evaluate("() => { document.getElementById('hideVisit').click(); _MR.fit(_MR.openFrame || _MR.frame, false); }")
        assert not phone or len(taps[True]) >= 10, taps
        if phone: print("Taps that kept their card:", len(taps[True]), "· on marks that wait for a closer view:", len(taps[False]))
        page.evaluate("_MR.library()")
        page.wait_for_function("document.getElementById('baseCanvas').width === 0")
        assert not errors, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--standalone", type=Path, required=True)
    parser.add_argument("--width", type=int, action="append", help="Only this width (default: 1360 and 390)")
    parser.add_argument("--only", choices=("site", "standalone"), help="Only one of the two editions")
    args = parser.parse_args()
    if not (args.site / "index.html").is_file() or not args.standalone.is_file():
        parser.error("Expected a site containing index.html and a standalone HTML file")
    with sync_playwright() as pw:
        chromium = os.environ.get("CHROMIUM") or which("chromium") or which("chromium-browser") or which("google-chrome")
        browser = pw.chromium.launch(executable_path=chromium)
        for source in [s for s, name in ((args.site, "site"), (args.standalone, "standalone")) if args.only in (None, name)]:
            for width in args.width or (1360, 390):
                check(browser, source.resolve(), width)
        browser.close()
    print("Site checks passed.")
