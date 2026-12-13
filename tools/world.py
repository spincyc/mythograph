"""Render the three world sheets with a local browser that supports embedded WOFF2."""
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 8400, "height": 5760})
    for style in ["parchment", "relief", "ink"]:
        svg = Path(sys.argv[1], style, "banished-lands.svg")
        page.goto(svg.resolve().as_uri())
        page.evaluate("document.fonts.ready")
        assert page.locator("svg").count() == 1
        assert page.locator("text").count() > 45
        dest = Path("maps", style)
        dest.parent.mkdir(exist_ok=True)
        if style == "ink":
            page.screenshot(path=dest.with_suffix(".png"), timeout=120000)
        else:
            page.screenshot(path=dest.with_suffix(".jpg"), quality=95, timeout=120000)
        print("Rendered", style, flush=True)
    browser.close()
