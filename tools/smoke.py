"""Exercise a Mythograph reader and its exports in offline Chromium."""
from pathlib import Path
import shutil
import struct
import argparse
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright, expect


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
        assert raw.startswith(b"\x89PNG") and len(raw) > 100000
        assert max(struct.unpack(">II", raw[16:24])) == int(mode)
    file.delete()
    page.click("#save .close")


def tour(page, cards, html):
    page.goto(html)
    expected_cards = page.evaluate("new Set(atlasData.worlds.map(w=>w.title)).size")
    expect(page.locator(".folio")).to_have_count(expected_cards)
    for button in page.locator("#categories button").all()[1:]:
        button.click()
        category = button.text_content()
        expected = page.evaluate(
            "c=>new Set(atlasData.worlds.filter(w=>w.category===c).map(w=>w.title)).size",
            category,
        )
        expect(page.locator(".folio:visible")).to_have_count(expected)
    page.locator("#categories button").first.click()
    count = 0
    for i in cards:
        page.locator(".folio").nth(i).click()
        series = page.locator("#saga option").all_text_contents()
        for index, saga in enumerate(series):
            if len(series) > 1:
                page.select_option("#saga", index=index)
            page.click("#guide")
            page.click("#info .close")
            if page.locator("#area").is_visible():
                page.select_option("#area", index=1)
            # Inspect all style options and return to the initial style.
            for style in reversed(page.locator("#styles button").all()):
                style.click()
                page.locator("#base").evaluate("el=>el.decode()")
            print(saga, flush=True)
            if saga == "The Faithful and the Fallen":
                download(page, str(page.evaluate("atlasData.sizes.at(-1)")), "region")
                page.locator("#books button").first.click()
                page.click("#next")
                page.click("#next")
                assert page.locator("#currentStop").text_content().startswith("Stop 2 of ")
                download(page, "svg", "journey")
                page.click("#whole")
                page.locator("#overlay [data-stop]").first.click()
                expect(page.locator("#callout")).to_be_visible()
                page.locator("#visits button").first.click()
                expect(page.locator(".stops .selected")).to_have_count(1)
                page.click("#whole")
                page.click("#follow summary")
                page.click("#follow button[data-index='1']")
                assert page.input_value("#person") == "Corban"
                page.click("#clear")
            # Exercise every selector in one browser task per series. Painting
            # hundreds of intermediate selections slows headless CI considerably.
            count += page.evaluate("""() => {
                const one = s => document.querySelector(s);
                const buttons = [...document.querySelectorAll("#books button")];
                if (one("#travel").hidden) return 0;
                const volumes = buttons.length || one("#volume").options.length - 1;
                for (let j=0; j<volumes; j++) {
                  if(buttons.length) buttons[j].click();
                  else {
                    one("#volume").value=String(j);
                    one("#volume").dispatchEvent(new Event("change"));
                  }
                  if(!one(".entry .stops button"))throw Error("Missing journey");
                  if(!one("#types").hidden) {
                    one("[data-kind=groups]").click();
                    one(".members button")?.click();
                    one("[data-kind=people]").click();
                  }
                  if (!one("#compare").hidden) {
                    one("#compare").click();
                    if(!one(".entry + .entry"))throw Error("Missing comparison");
                    one(".entry + .entry .stops button").click();
                    if(!one(".entry + .entry .selected"))throw Error("Stop is inactive");
                    one("#compare").click();
                    if(one(".entry + .entry"))throw Error("Comparison left open");
                  }
                  one("#clear").click();
                }
                return volumes;
            }""")
            if saga == "The Sun Eater":
                download(page, str(page.evaluate("atlasData.sizes[0]")), "world")
            page.click("#reset")
            expect(page.locator("#percent")).to_have_text("100%")
            page.click("#in")
            expect(page.locator("#percent")).to_have_text("150%")
            before = page.locator("#surface").bounding_box()["x"]
            page.mouse.move(700, 380)
            page.mouse.down()
            page.mouse.move(780, 435)
            page.mouse.up()
            page.wait_for_function("x => document.querySelector('#surface').getBoundingClientRect().x > x + 70", arg=before)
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
    page.locator("#matches button").first.click()
    expect(page.locator("#realm")).to_have_text("Urth")
    expect(page.locator(".time-note")).to_be_visible()
    page.click("#searchWorld")
    page.fill("#query", "Matachin Tower")
    page.locator("#matches button").filter(has_text="Visit").first.click()
    expect(page.locator(".stops .selected")).to_contain_text("Matachin Tower")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#back")
    page.click("#searchAll")
    page.fill("#query", "eowyn")
    page.press("#query", "Enter")
    expect(page.locator("#realm")).to_have_text("Middle-earth")
    expect(page.locator("#finder")).not_to_be_visible()
    page.click("#back")
    page.locator(".folio").filter(has_text="Malazan").first.click()
    page.select_option("#saga", "Bauchelain and Korbal Broach")
    page.select_option("#volume", "0")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#next")
    assert page.locator("#currentStop").text_content().startswith("Stop 1 of ")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--atlas", type=Path, default=Path("mythograph.html"))
    parser.add_argument("partitions", nargs="*", help="comma-separated card indices, or mobile for the stock collection")
    args = parser.parse_args()
    html = args.atlas.resolve().as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        errors = []
        total = 0
        reader = browser.new_page(offline=True)
        reader.goto(html)
        expected = reader.evaluate("atlasData.worlds.flatMap(w=>w.books).length")
        cards = reader.evaluate("[...new Set(atlasData.worlds.map(w=>w.title))]")
        reader.close()
        partitions = args.partitions or [
            ",".join(str(i) for i in range(start, min(start + 2, len(cards))))
            for start in range(0, len(cards), 2)
        ]
        if not args.partitions and {"The Book of the New Sun", "The Lord of the Rings", "Malazan"} <= set(cards):
            partitions.append("mobile")
        # Release decoded map artwork between test groups.
        for partition in partitions:
            reader = browser.new_page(offline=True, viewport={"width": 1200, "height": 748})
            reader.on("pageerror", lambda e: errors.append(str(e)))
            reader.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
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
