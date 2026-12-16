#!/usr/bin/env python3
"""Exercise the Douay-Rheims reader from both Mythograph catalogues in Chromium.

Run python3 tests/bible_browser.py with Playwright and Chromium installed.
Pass --site DIR and --standalone FILE to reuse existing full builds.
"""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil
import subprocess
import tempfile
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright


REPO = Path(__file__).resolve().parents[1]
ORIGIN = "http://mythograph.test"


def check_reader(reader, narrow, capture):
    """Run the same interactions against the site page and the offline frame."""
    locate = reader.locator

    def view(name):
        tab = locate(f'#modes [data-mode="{name}"]')
        tab.click()
        expect(tab).to_have_attribute("aria-pressed", "true")
        expect(locate("#reading" if name == "Text" else "#study")).to_be_visible()

    def passage(reference, phrase):
        expect(locate("#reference")).to_have_text(reference)
        chapter, verse = reference.split()[-1].split(":")
        expect(locate("#chapter")).to_have_value(chapter)
        expect(locate("#verse")).to_have_value(verse)
        expect(locate("#passage .verse.sel")).to_contain_text(phrase)

    def fits(label):
        # The tab strip scrolls horizontally by design. The content panes must fit.
        clipped = locate("body, #study, #reading, #dialogBody").evaluate_all(
            """els => els.filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
                .map(e => [e.id || e.tagName, e.clientWidth, e.scrollWidth])"""
        )
        assert not clipped, (label, clipped)
        capture(label)

    # A route is the first sheet. Switching to the text must keep its verse.
    passage("Genesis 11:31", "Ur of the Chaldees")
    expect(locate("#mapbox .marks .leg")).not_to_have_count(0)
    expect(locate("#tripDock")).to_contain_text("Ur of the Chaldees")
    expect(locate("#itinerary")).to_be_visible(visible=not narrow)
    fits("overview")
    locate('[data-shift="1"]').click()
    expect(locate("#reference")).to_have_text("Genesis 12:4")
    if not narrow:
        locate("#readMap").click()
        expect(locate("#passage .verse.sel")).to_be_in_viewport()
        locate("#readMap").click()
    else:
        locate("#tripDock [data-reading]").click()
        expect(locate("#passage .verse.sel")).to_be_in_viewport()
        view("Map")
    view("Timeline")
    locate("#chapter").select_option("1")
    passage("Genesis 1:1", "In the beginning God created heaven")
    expect(locate("#reading")).to_be_visible(visible=not narrow)
    locate('#detail [data-parallel="book"]').click()
    expect(locate("#heading")).to_have_text("Parallel passages")
    locate('#dialog [data-parallel="all"]').click()
    assert locate(".comparison").count() >= 175
    ancestry = locate(".comparison").filter(has_text="Matthew 1:16").filter(has_text="Luke 3:23").first
    if not ancestry.evaluate("e => e.open"):
        ancestry.locator("summary").click()
    expect(ancestry.locator("blockquote")).not_to_have_count(0)
    ancestry.locator("button").filter(has_text="Luke 3:23").first.click()
    passage("Luke 3:23", "who was of Heli")
    locate("#openBooks").click()
    expect(locate("#dialog [data-book]")).to_have_count(73)
    locate('#dialog [data-book="DAN"]').click()
    expect(locate("#dialog")).to_be_hidden()
    expect(locate("#chapter option")).to_have_count(14)

    # Daniel 3 includes the prayer of Azarias and the canticle of the three youths.
    locate("#chapter").select_option("3")
    expect(locate("#verse option")).to_have_count(100)
    locate("#verse").select_option("100")
    passage("Daniel 3:100", "an everlasting kingdom")
    expect(locate("#passage .verse.sel")).to_be_in_viewport()
    if narrow:
        expect(locate("#study")).to_be_hidden()
    fits("passage")
    locate("#passage").get_by_text("Next chapter", exact=False).click()
    passage("Daniel 4:1", "flourishing in my palace")
    locate("#passage").get_by_text("Previous chapter", exact=False).click()
    expect(locate("#reference")).to_have_text("Daniel 3:1")

    # A section selection opens Text on a phone and keeps both panes on desktop.
    locate("#chapter").select_option("13")
    locate("#verse").select_option("45")
    passage("Daniel 13:45", "a young boy")
    view("Timeline")
    selected = locate(".timeline .entry.sel")
    expect(selected).to_contain_text("13:42")
    expect(selected).to_be_in_viewport()
    fits("timeline")
    locate("#filter").fill("no such section")
    expect(locate("#empty")).to_be_visible()
    locate("#filter").fill("Susanna")
    expect(locate("#empty")).to_be_hidden()
    selected.click()
    passage("Daniel 13:42", "Susanna cried")
    expect(locate("#reading")).to_be_visible()
    expect(locate("#passage .verse.sel")).to_be_in_viewport()

    view("Relationships")
    locate("#filter").fill("Habacuc")
    locate(".relation:visible").filter(has_text="14:36").click()
    passage("Daniel 14:36", "Habacuc cried")

    view("Map")
    locate("#travelers").click()
    locate('#dialog [data-pick="local"]').click()
    locate('#dialog [data-track="DAN-1"]').click()
    if narrow:
        locate("#showRail").click()
    expect(locate("#detail .eyebrow")).to_contain_text("3 of 3")
    expect(locate("#mapbox .marks path[stroke-dasharray]").first).to_be_visible()
    expect(locate("#detail .entry [data-place]")).to_have_text(["Judea", "Babylon", "Judea"])
    if narrow:
        locate("#itinerary [data-rail]").click()
    earth = locate("#mapbox .earth")
    fitted = earth.get_attribute("transform")
    locate('#mapbox [title="Zoom in"]').click()
    expect(earth).not_to_have_attribute("transform", fitted)
    locate("#mapbox").get_by_text("Fit", exact=True).click()
    expect(earth).to_have_attribute("transform", fitted)
    fits("journey")
    if narrow:
        locate("#showRail").click()
    locate("#detail .entry [data-place]").nth(1).click()
    passage("Daniel 14:35", "set him in Babylon")

    view("Charts")
    expect(locate(".stats")).to_contain_text("531")
    expect(locate(".strip button")).to_have_count(14)
    locate(".strip button").nth(2).click()
    expect(locate(".strip .sel")).to_have_attribute("aria-label", "Chapter 3, 100 verses")
    expect(locate("#reference")).to_have_text("Daniel 3:1")
    fits("charts")

    locate("#openSearch").click()
    locate("#find").fill("Matthew 1:16")
    locate("#results .chip").filter(has_text="Matthew 1:16").click()
    passage("Matthew 1:16", "Joseph the husband of Mary")
    locate("#passage .tags").get_by_text("Mary", exact=True).click()
    expect(locate(".family .sel b")).to_have_text("Mary")
    locate(".family .relative").filter(has_text="Joseph").click()
    expect(locate(".family .sel b")).to_have_text("Joseph")
    expect(locate(".family")).to_contain_text("Jesus")
    fits("family")
    locate('[data-switch="Gospels"]').click()
    expect(locate(".pair .list")).to_have_count(2)
    locate(".pair").get_by_text("Heli · 3:23", exact=True).click()
    passage("Luke 3:23", "who was of Heli")

    locate("#openSearch").click()
    locate("#find").fill("In the beginning was the Word")
    hit = locate("#results .entry").filter(has_text="John 1:1")
    expect(hit).to_be_visible()
    locate("#switchScope").click()
    expect(hit).to_have_count(0)
    locate("#switchScope").click()
    hit.click()
    passage("John 1:1", "the Word was God")
    expect(locate("#external")).to_have_attribute("href", "https://ebible.org/engDRA/JHN01.htm#V1")
    fits("search-result")

    # The alternate witness is opt-in. Search, the spoken label and a
    # personal path must keep the supplied reading even after comparison.
    locate("#openSearch").click()
    locate("#find").fill("Osee 2:22")
    locate("#results .chip").filter(has_text="Osee 2:22").click()
    original = "And the earth shall hear the core, and the wine, and the oil, and these shall hear Jezrahel."
    passage("Osee 2:22", original)
    expect(locate("#external")).to_have_attribute("href", "https://ebible.org/engDRA/HOS02.htm#V22")
    expect(locate("#passage")).not_to_contain_text("hear the corn")
    compare = locate("#passage [data-variant]")
    compare.press("Enter")
    expect(locate("#heading")).to_have_text("Osee 2:22 · Two readings")
    expect(locate("#dialogBody blockquote")).to_have_text([original, original.replace("core", "corn")])
    expect(locate("#dialogBody a")).to_have_text("Douay-Rheims Online")
    expect(locate("#dialogBody a")).to_have_attribute("href", "https://www.drbo.org/chapter/33002.htm")
    fits("osee-readings")
    locate("#close").press("Escape")
    expect(compare).to_be_focused()
    expect(locate("#passage .verse.sel")).to_have_attribute("aria-label", "Osee 2:22 " + original)
    locate("#passage [data-compose]").click()
    expect(locate("#linkText")).to_have_text(original)
    locate("#close").click()
    locate("#openSearch").click()
    locate("#switchScope").click()
    match = locate("#results .entry").filter(has_text="Osee 2:22")
    locate("#find").fill("hear the core")
    expect(match).to_contain_text(original)
    locate("#find").fill("hear the corn")
    expect(match).to_have_count(0)
    locate("#close").click()
    locate("#verse").select_option("21")
    expect(compare).to_have_count(0)

    # Select a journey by an earlier name. All three stops in Acts 14:20
    # remain distinct and traversable, including the return to Iconium.
    locate("#travelers").click()
    locate("#travelerFilter").fill("Saul")
    locate('#dialog [data-track="paul"]').click()
    if narrow:
        locate("#showRail").click()
    locate("#tripStage").select_option("1")
    expect(locate("#reference")).to_have_text("Acts 13:1")
    expect(locate("#mapbox [data-leg='2']")).to_have_count(0)
    expect(locate("#mapbox [data-leg='10']")).to_have_count(1)
    locate('#scrub').fill('18')
    for i, place in enumerate(("Lystra", "Iconium", "Antioch in Pisidia")):
        if i:
            locate('[data-shift="1"]').click()
        expect(locate("#tripDock strong")).to_have_text(place)
        expect(locate("#reference")).to_have_text("Acts 14:20")
    locate("#startPath").click()
    expect(locate("#pathSite option:checked")).to_contain_text("Antioch in Pisidia")
    locate("#close").click()
    locate("[data-follow]").click()
    locate('[data-style="obsidian"]').click()
    expect(locate("#detail")).to_have_attribute("data-style", "obsidian")
    fits("regional")
    locate("#mapbox .visit.focus .bead").click()
    expect(locate('#dialog [data-step="13"]')).to_have_count(1)
    locate('#dialog [data-step="19"]').click()
    expect(locate("#reference")).to_have_text("Acts 14:20")
    locate("#tripPlay").click()
    expect(locate("#tripPlay")).to_have_attribute("aria-label", "Pause journey")
    locate("#tripPlay").click()
    expect(locate("#tripPlay")).to_have_attribute("aria-label", "Play journey")

    # Check book transitions and that an unlocated crossing stays a break.
    locate("#travelers").click()
    locate('#dialog [data-track="exodus"]').click()
    locate("#scrub").fill("3")
    expect(locate("#reference")).to_have_text("Exodus 13:20")
    locate('[data-shift="1"]').click()
    expect(locate("#reference")).to_have_text("Numbers 33:7")
    expect(locate("#mapbox [data-leg='3']")).to_have_count(1)
    expect(locate("#mapbox [data-leg='4'], #mapbox [data-leg='5']")).to_have_count(0)
    locate('[data-shift="1"]').click()
    expect(locate("#reference")).to_have_text("Exodus 14:22")
    expect(locate("#tripDock strong")).to_contain_text("Unplaced")

    # Build a personal path from two books and a range of the same journey.
    locate("#startPath").click()
    locate("#pathName").fill("Across books")
    locate("#pathBook").select_option("GEN")
    locate("#pathChapter").select_option("12")
    locate("#pathVerse").select_option("6")
    expect(locate("#linkText")).to_contain_text("Sichem")
    locate("#addVisit").click()
    locate("#pathBook").select_option("ACT")
    locate("#pathChapter").select_option("28")
    locate("#pathVerse").select_option("16")
    locate("#addVisit").click()
    expect(locate("#draftRows")).to_contain_text("Rome")
    locate("#append summary").click()
    locate("#sliceStart").select_option("2")
    locate("#sliceEnd").select_option("4")
    locate("#appendStops").click()
    expect(locate(".draft-stop")).to_have_count(5)
    locate('[data-remove="4"]').click()
    locate('[data-up="1"]').click()
    locate('[data-gap="1"]').click()
    fits("path")
    locate("#seePath").click()
    expect(locate("#scrub")).to_have_attribute("max", "4")
    expect(locate("#mapbox [data-leg='1']")).to_have_count(0)
    expect(locate("#reference")).to_have_text("Acts 28:16")
    locate('[data-shift="1"]').click()
    expect(locate("#reference")).to_have_text("Genesis 12:6")
    locate("#travelers").click()
    locate('#dialog [data-track="mine"]').click()
    expect(locate("#reference")).to_have_text("Acts 28:16")


def check_map_layout(page):
    """Fit every published itinerary using the actual journey picker buttons."""
    result = page.evaluate("""async () => {
        await document.fonts.ready;
        const one = s => document.querySelector(s);
        const all = s => [...document.querySelectorAll(s)];
        const rect = e => e.getBoundingClientRect();
        const overlaps = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 &&
            a.top < b.bottom - 1 && a.bottom > b.top + 1;
        const choices = () => all('#routeMatches [data-track]:not([data-track="mine"])');
        one('#travelers').click();
        const routes = choices();
        one('#dialog [data-pick="all"]').click();
        routes.push(...choices());
        one('#close').click();

        // Reuse the picker buttons without rebuilding the entire menu at
        // each stop. Clicks still run the reader's normal selection code.
        const errors = [];
        for (const [i, route] of routes.entries()) {
            route.hidden = true;
            document.body.appendChild(route);
            route.click();
            route.remove();
            const fail = issue => errors.push([route.dataset.track, issue]);
            const stops = all('#itinerary .waypoint');
            if (!stops.length || (stops.some(s => !s.matches('.unknown')) && !one('.visit')))
                fail('missing itinerary or pin');
            for (const leg of all('.marks [data-leg]'))
                if (stops[+leg.dataset.leg].matches('.broken')) fail('line across a gap');
            for (const el of all('body, #detail, #tripDock, #itinerary, .trip-steps, #ribbon, header'))
                if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) fail('overflow in ' + el.id);

            const area = rect(one('#mapbox'));
            const controls = all('#itinerary:not([hidden]), #tripDock, #mapbox .tools, #showRail:not([hidden])').map(rect);
            const labels = all('.marks .label').map(rect);
            for (const box of labels.concat(all('.marks .bead').map(rect))) {
                if (box.left < area.left || box.top < area.top ||
                    box.right > area.right || box.bottom > area.bottom) fail('clipped marker or label');
                if (controls.some(r => overlaps(box, r))) fail('covered by controls');
                if (labels.some(r => box !== r && overlaps(box, r))) fail('label collision');
            }
            if (i % 40 === 39) await new Promise(requestAnimationFrame);
        }
        return {count: new Set(routes.map(r => r.dataset.track)).size, errors};
    }""")
    assert result["count"] >= 590 and not result["errors"], result
    print(f"Checked {result['count']} fitted routes at {page.viewport_size['width']}px", flush=True)


def run_catalogue(browser, source, narrow, shots):
    site = source.is_dir()
    build = "site" if site else "standalone"
    label = f"{build}-{'narrow' if narrow else 'desktop'}"
    print(f"Checking {label}", flush=True)
    viewport = {"width": 390 if narrow else 1360, "height": 844}
    errors = []
    requests = []

    def serve(route):
        # Playwright serves the site from disk without binding a port. Block
        # off-site traffic, including requests from the inline reader.
        url = urlsplit(route.request.url)
        requests.append(url.path)
        if site and url.scheme == "http" and url.netloc == "mythograph.test":
            file = (source / unquote(url.path).lstrip("/")).resolve()
            if file.is_relative_to(source) and file.is_file():
                return route.fulfill(path=file)
        errors.append("Unexpected request " + route.request.url)
        route.abort()

    with browser.new_context(viewport=viewport, service_workers="block") as context:
        context.route("http://**/*", serve)
        context.route("https://**/*", serve)
        page = context.new_page()
        page.set_default_timeout(8000)
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)

        def capture(name):
            if shots:
                page.screenshot(path=shots / f"{label}-{name}.png")

        def enter_reader():
            if site:
                page.wait_for_url(ORIGIN + "/bible.html#**")
                return page
            expect(page.locator("#bibleDialog[open] iframe[srcdoc]")).to_be_visible()
            # Resolve once. A FrameLocator serializes the multi-megabyte
            # srcdoc attribute again for every action in some Chromium builds.
            frame, = page.main_frame.child_frames
            return frame

        try:
            page.goto(ORIGIN + "/index.html" if site else source.as_uri())
            button = page.locator("#shelves > li:has([data-kind=bible]) > a")
            expect(button).to_be_visible()
            expect(page.locator("#bible-data")).to_have_count(0 if site else 1)
            expect(page.locator("#bibleDialog iframe")).to_have_count(0)
            assert "/bible.html" not in requests, "Bible fetched before being opened"
            button.click()
            reader = enter_reader()
            check_reader(reader, narrow, capture)
            # A withdrawn proposal must leave an unplaced verse between
            # its neighbours when this personal path is next opened.
            reader.evaluate("""() => {
                const key = "mythograph.dra.path.1";
                const record = JSON.parse(localStorage.getItem(key));
                record.stops[2][2] = "retired-location";
                localStorage.setItem(key, JSON.stringify(record));
            }""")
            reader.locator("#home").click()
            expect(button).to_be_visible()
            expect(page.locator("#bibleDialog iframe")).to_have_count(0)

            # A shared alias is a journey result in the main atlas too.
            page.locator("#searchAll").click()
            page.locator("#query").fill("Abram")
            abram = page.locator("#matches [data-hit]").filter(has_text="From Ur to the tents")
            abram.click()
            reader = enter_reader()
            expect(reader.locator("#tripDock")).to_contain_text("Genesis 11:31")
            reader.locator("#travelers").click()
            reader.locator('#dialog [data-track="mine"]').click()
            expect(reader.locator("#scrub")).to_have_attribute("max", "4")
            reader.locator("#scrub").fill("3")
            expect(reader.locator("#tripDock")).to_contain_text("Unplaced")
            expect(reader.locator("#reference")).to_have_text("Exodus 13:20")
            expect(reader.locator("#mapbox [data-leg]")).to_have_count(0)
            reader.locator("#home").click()
            expect(button).to_be_visible()

            # The standalone frame closes back to its originating result.
            # Home on the separate site page opens the catalogue instead.
            if site:
                page.locator("#searchAll").click()
            else:
                expect(page.locator("#bibleDialog iframe")).to_have_count(0)
                expect(page.locator("#query")).to_have_value("Abram")
                expect(abram).to_be_focused()

            # Reopen via catalogue search using the modern name for Tobias.
            page.locator("#query").fill("Tobit 2:1")
            page.locator("#matches [data-hit]").filter(has_text="Tobias").click()
            reader = enter_reader()
            expect(reader.locator("#reference")).to_have_text("Tobias 2:1")
            expect(reader.locator("#passage .verse.sel")).to_contain_text("a good dinner")
            if site:
                assert "/bible.html" in requests
                check_map_layout(page)
            else:
                assert page.url == source.as_uri() and not requests, requests
        finally:
            if errors:
                raise AssertionError((label, errors))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, help="Existing full --site build directory")
    parser.add_argument("--standalone", type=Path, help="Existing full --out HTML file")
    parser.add_argument("--shots", type=Path, help="Optional directory for verification PNGs")
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    scratch = REPO / ".scratch"
    scratch.mkdir(exist_ok=True)
    builds = nullcontext() if args.site and args.standalone else tempfile.TemporaryDirectory(dir=scratch, prefix="bible-browser-")
    with builds as td:
        site = args.site or Path(td) / "site"
        standalone = args.standalone or Path(td) / "atlas.html"
        for build, path, existing in [("--site", site, args.site), ("--out", standalone, args.standalone)]:
            if existing is None:
                subprocess.run(["node", "tools/build.js", "--vector-only", build, str(path)], cwd=REPO, check=True)
        if not (site / "index.html").is_file() or not standalone.is_file():
            parser.error("Expected a --site directory containing index.html and a --standalone HTML file")
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=shutil.which("chromium") or shutil.which("google-chrome"))
            try:
                for source in (site, standalone):
                    for narrow in (False, True):
                        run_catalogue(browser, source.resolve(), narrow, args.shots)
            finally:
                browser.close()
    print("Bible reader and catalogue checks passed.")


if __name__ == "__main__":
    main()
