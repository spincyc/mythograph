"""Exercise a Mythograph reader and its exports in offline Chromium."""
from pathlib import Path
import shutil
import struct
import argparse
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright, expect


def offline_page(browser, errors):
    page = browser.new_page(offline=True, viewport={"width": 1280, "height": 800})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    return page


def download(page, mode, framing):
    page.click("#export")
    page.select_option("#framing", framing)
    page.select_option("#format", mode)
    with page.expect_download(timeout=90000) as pending:
        page.click("#saveFile")
    file = pending.value
    assert file.failure() is None
    if page.evaluate("atlasData.title") == "Mythograph":
        assert file.suggested_filename.startswith("mythograph-")
    if mode == "svg":
        root = ET.parse(file.path()).getroot()
        assert max(int(root.get(k)) for k in ("width", "height")) == page.evaluate("atlasData.sizes[0]")
        labels = " ".join(e.text or "" for e in root.findall(".//{*}text"))
        assert len(labels) > 20
        if framing == "journey":
            assert "Stop 2" in labels and "Corban" in labels
    else:
        raw = file.path().read_bytes()
        assert raw.startswith(b"\x89PNG") and len(raw) > 80000
        assert max(struct.unpack(">II", raw[16:24])) == int(mode)
    file.delete()
    page.click("#save .close")


def open_collection(page, title):
    # A study can share a collection's title, so ask for the entry with sheets.
    link = page.evaluate_handle(
        "title => _MR.libraryEntries().find(e => e.sheets && e.title === title).el.firstElementChild", title)
    link.as_element().click()
    expect(page.locator("main")).to_be_visible()


def check_library(page):
    entries = page.locator("#shelves > li")
    expect(entries).to_have_count(page.evaluate("_MR.libraryEntries().length"))
    page.fill("#catalogFilter", "Othello")
    expect(entries).to_have_count(0)
    page.fill("#catalogFilter", "Hamlet")
    expect(entries).to_have_count(1)
    entries.locator("a").first.click()
    study = page.frame_locator("#workPlate")
    expect(study.locator("tbody button").first).to_be_visible()
    page.click("#workPlateClose")
    expect(page.locator("#workPlateDialog")).to_be_hidden()
    page.click("#catalogReset")
    page.click('#kinds [data-kind="figure"]')
    expect(entries).to_have_count(page.evaluate("_MR.libraryEntries().filter(e => e.kinds.has('figure')).length"))
    page.click("#catalogReset")


def tour(page, cards, html):
    page.goto(html)
    titles = page.evaluate("[...new Set(atlasData.worlds.map(w=>w.title))]")
    if len(titles) > 1:
        shelves = page.locator("#categories option").evaluate_all("o => o.map(x => x.value).filter(Boolean)")
        for shelf in shelves if len(shelves) > 1 else []:
            page.select_option("#categories", shelf)
            expected = page.evaluate("s => _MR.libraryEntries().filter(e => e.category === s).length", shelf)
            expect(page.locator("#shelves > li")).to_have_count(expected)
        if len(shelves) > 1:
            page.select_option("#categories", "")
    count = 0
    for i in cards:
        open_collection(page, titles[i])
        map_btns = page.locator("#mapTabs button")
        map_count = map_btns.count() or 1
        for m_idx in range(map_count):
            if map_btns.count() > 1:
                map_btns.nth(m_idx).click()
            series_btns = page.locator("#seriesTabs button")
            series_count = series_btns.count() or 1
            for s_idx in range(series_count):
                if series_btns.count() > 1:
                    series_btns.nth(s_idx).click()
                saga = (
                    series_btns.nth(s_idx).get_attribute("data-series")
                    if series_btns.count() > 1
                    else page.evaluate("document.querySelector('#realm')?.textContent || ''")
                )
                page.click("#guide")
                page.click("#infoDialog .close")
                if page.locator("#tabExplore").is_visible():
                    page.click("#tabExplore")
                if page.locator("#regions").is_visible():
                    page.click("#regionsBtn")
                    page.locator("#regionsList .region-opt").first.click()
                if page.locator("#tabView").is_visible():
                    page.click("#tabView")
                for style in reversed(page.locator("#styles button").all()):
                    style.click()
                if page.locator("#tabExplore").is_visible():
                    page.click("#tabExplore")
                print(saga, flush=True)
                if saga == "The Banished Lands":
                    download(page, str(page.evaluate("atlasData.sizes.at(-1)")), "region")
                    page.locator("#books [data-book-pick]").first.click()
                    page.click("#next")
                    page.click("#next")
                    assert "Stop 2 of " in page.locator("#currentStop").text_content()
                    download(page, "svg", "journey")
                    page.click("#whole")
                    page.click("#follow summary")
                    page.locator("#follow button").nth(1).click()
                    assert page.locator(".route-chip .chip-name").first.text_content() == "Corban"
                    page.click("#clear")
                count += page.evaluate("""() => {
                    const one = s => document.querySelector(s);
                    const g = _MR.data.geography;
                    if (g.chart === "genealogy") {
                      // The genealogy shelf exposes each tour's people in its index.
                      for (const book of _MR.cycles) {
                        const name = book.routes[0].stops[0];
                        const person = g.nodes.find(n => n.name === name);
                        one("#indexItems [data-diag-node=" + CSS.escape(person.id) + "]").click();
                        if (one("#visitName").textContent !== name) throw Error("Wrong index entry: " + name);
                        one("#hideVisit").click();
                      }
                      return _MR.cycles.length;
                    }
                    if (one("#travel").hidden) return 0;
                    const volumes = document.querySelectorAll("#books [data-book-pick]").length;
                    for (let j = 0; j < volumes; j++) {
                      document.querySelectorAll("#books [data-book-pick]")[j].click();
                      if (!one(".entry .stops button")) throw Error("Missing journey");
                      if (!one("#types").hidden) {
                        one("[data-kind=groups]").click();
                        one(".roster-pick")?.click();
                        one("[data-kind=people]").click();
                      }
                      const addBtn = one(".roster-add:not(.added)");
                      if (addBtn && g.chart === "timeline" && _MR.dynamicView) {
                        addBtn.click();
                        if (_MR.dynamicView.actor !== addBtn.dataset.toggle) throw Error("Missing timeline actor");
                      } else if (addBtn) {
                        addBtn.click();
                        if (!one(".entry + .entry")) throw Error("Missing multi-route overlay");
                        one(".entry + .entry .stops button").click();
                        if (!one(".entry + .entry .selected")) throw Error("Stop is inactive");
                        one("#routeChips [data-remove='1']")?.click();
                      }
                      one("#clear").click();
                    }
                    return volumes;
                }""")
                if saga == "The Settled Galaxy":
                    download(page, str(page.evaluate("atlasData.sizes[0]")), "world")
                page.click("#reset")
                expect(page.locator("#percent")).to_have_text("100%")
                page.click("#in")
                expect(page.locator("#percent")).to_have_text("150%")
                page.locator("#viewport").hover()
                page.mouse.wheel(0, -250)
                expect(page.locator("#percent")).not_to_have_text("150%")
                page.locator("#viewport").press("Home")
                expect(page.locator("#percent")).to_have_text("100%")
        page.click("#back")
    print("Exercised", count, "volumes", flush=True)
    return count


def mobile(page):
    page.set_viewport_size({"width": 375, "height": 790})
    page.click("#searchAll")
    page.fill("#query", "Severian")
    page.locator("#matches [data-hit]").first.click()
    expect(page.locator("#realm")).to_have_text("Urth")
    expect(page.locator(".time-note")).to_be_visible()
    page.click("#searchWorld")
    page.fill("#query", "Matachin Tower")
    page.locator("#matches [data-hit]").filter(has_text="Visit").first.click()
    expect(page.locator(".stops .selected")).to_contain_text("Matachin Tower")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#back")
    page.click("#searchAll")
    page.fill("#query", "eowyn")
    page.press("#query", "Enter")
    expect(page.locator("#realm")).to_have_text("Middle-earth")
    expect(page.locator("#finder")).not_to_be_visible()
    page.click("#back")
    open_collection(page, "Malazan")
    page.locator('#mapTabs button[data-map-id="malazan-darujhistan"]').click()
    page.locator("#books [data-book-pick]").first.click()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#next")
    assert "Stop 1 of " in page.locator("#currentStop").text_content()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--atlas", type=Path, default=Path("mythograph.html"))
    parser.add_argument("partitions", nargs="*", help="comma-separated collection indices, or mobile for the stock collection")
    args = parser.parse_args()
    html = args.atlas.resolve().as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium") or shutil.which("google-chrome"))
        errors = []
        total = 0
        reader = offline_page(browser, errors)
        reader.goto(html)
        expected = reader.evaluate("atlasData.worlds.flatMap(w=>w.books).length")
        cards = reader.evaluate("[...new Set(atlasData.worlds.map(w=>w.title))]")
        if reader.locator("#works-data").count() and len(cards) > 1:
            check_library(reader)
        reader.close()
        assert not errors, errors
        partitions = args.partitions or [
            ",".join(str(i) for i in range(start, min(start + 2, len(cards))))
            for start in range(0, len(cards), 2)
        ]
        if not args.partitions and {"The Solar Cycle", "The Lord of the Rings", "Malazan"} <= set(cards):
            partitions.append("mobile")
        for partition in partitions:
            reader = offline_page(browser, errors)
            if partition == "mobile":
                reader.goto(html)
                mobile(reader)
            else:
                total += tour(reader, [int(k) for k in partition.split(",")], html)
            reader.close()
            assert not errors, errors
        if not args.partitions:
            assert total == expected
        browser.close()
        print("Offline reader checks passed.")
