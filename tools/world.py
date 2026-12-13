"""Render the world sheets with a browser supporting embedded WOFF2."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

source = Path(sys.argv[1])
dest = Path("maps", source.name)
dest.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 8400, "height": 5760})
    for svg in sorted(source.glob("*/world.svg")):
        style = svg.parent.name
        page.goto(svg.resolve().as_uri())
        page.evaluate("document.fonts.ready")
        assert page.locator("svg").count() == 1
        assert page.locator("text").count() >= 10
        if style == "ink":
            page.screenshot(path=dest / "ink.png", timeout=120000)
        else:
            page.screenshot(path=dest / (style + ".jpg"), quality=95, timeout=120000)
        print("Rendered", style, flush=True)
    browser.close()
