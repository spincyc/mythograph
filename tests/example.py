"""Offline integration test of a bookless chart and a four-style collection."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright, expect


def check(reader, folder):
    flags = ["--spec", "examples/collection.json", "--engine", "examples/custom-engine"]
    html = Path(folder, "reader.html")
    html2 = Path(folder, "reader2.html")
    subprocess.run(["node", "tools/build.js", *flags, "--out", html], check=True)
    subprocess.run(["node", "tools/build.js", *flags, "--out", html2], check=True)
    assert html.read_bytes() == html2.read_bytes()
    hashes = json.loads(subprocess.check_output(["node", "tools/export.js", "--hash", *flags]))
    reader.goto(html.resolve().as_uri())
    expect(reader).to_have_title("The Coast Pilot")
    expect(reader.locator('meta[name="generator"]')).to_have_attribute("content", "Mythograph")
    expect(reader.locator("#back")).to_have_text("The Coast Pilot")
    expect(reader.locator("#categories option")).to_have_count(3)
    reader.locator("#shelves a").first.click()
    expect(reader.locator("#regions")).to_be_hidden()
    expect(reader.locator("#travel")).to_be_hidden()
    styles = {name.split("/")[1] for name in hashes if name.startswith("island/")}
    reader.click("#tabView")
    expect(reader.locator("#styles button")).to_have_count(len(styles))
    reader.click("#styles button[data-id=indigo]")
    reader.click("#back")
    reader.locator("#shelves a").last.click()
    reader.click("#tabView")
    expect(reader.locator("#styles button[aria-pressed=true]")).to_have_text("Indigo")
    reader.click("#tabExplore")
    reader.click("#export")
    assert reader.locator("#format option").evaluate_all("o=>o.map(x=>x.value)") == ["svg", "1600", "1024"]
    with reader.expect_download() as result:
        reader.click("#saveFile")
    raw = result.value.path().read_bytes()
    assert result.value.suggested_filename.startswith("the-coast-pilot-")
    assert hashlib.sha256(raw).hexdigest() == hashes["sound/indigo/world.svg"]
    reader.click("#save .close")
    reader.locator("#books button").first.click()
    reader.locator(".roster-add:not(.added)").first.click()
    reader.click("#next")
    reader.click("#export")
    with reader.expect_download() as result:
        reader.click("#saveFile")
    svg = ET.parse(result.value.path()).getroot()
    assert max(int(svg.get(attr)) for attr in ("width", "height")) == 1600
    assert "Eda" in "".join(svg.itertext())


if __name__ == "__main__":
    Path(".scratch").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=".scratch") as folder, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(offline=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        check(page, folder)
        assert not errors, errors
        browser.close()
        print("Example reader and Indigo downloads passed.")
