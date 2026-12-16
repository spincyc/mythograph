"""Exercise the works catalogue and its reading links in both full builds."""
import argparse
from pathlib import Path
import re
from shutil import which
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, source, width):
    site = source.is_dir()
    print("Checking works", "site" if site else "standalone", width, flush=True)
    errors, fetched = [], set()

    def serve(route):
        # Only the site may request resources. No web server or external network.
        url = urlsplit(route.request.url)
        if site and url.netloc == "mythograph.test":
            file = (source / unquote(url.path).lstrip("/")).resolve()
            if file.is_relative_to(source) and file.is_file():
                fetched.add(url.path)
                return route.fulfill(path=file)
        errors.append(route.request.url)
        route.abort()

    with browser.new_context(viewport={"width": width, "height": 844},
                             reduced_motion="reduce", service_workers="block") as context:
        context.route("http*://**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.set_default_timeout(12000)
        base = "http://mythograph.test/index.html" if site else source.as_uri()
        get = page.locator
        query = get("#catalogFilter")
        reader = get("#workReader")

        def fits():
            # The featured cards deliberately scroll sideways on a phone.
            panes = get("html, #library, #workControls, #workList, "
                        "#workReader, #workArticle, #workFigure, #workEvidence")
            clipped = panes.evaluate_all(
                """els => els.filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
                    .map(e => [e.id || e.tagName, e.clientWidth, e.scrollWidth])"""
            )
            assert not clipped, (page.url, clipped)

        def opened(title):
            expect(reader).to_be_visible()
            expect(get("#workTitle")).to_have_text(title)

        def mark(index):
            return get(f'#workFigure svg [data-mark="{index}"]')

        page.goto(base)
        expect(get("#showWorks")).to_have_attribute("aria-pressed", "true")
        expect(get("#workFeatured a")).to_have_count(3)
        fits()
        get(".work-pages [data-move='1']").first.click()
        expect(get("#workList a").first).to_be_focused()
        expect(page).to_have_url(re.compile(r"#works\?page=2$"))
        get("#showAtlases").click()
        expect(get("#showAtlases")).to_have_attribute("aria-pressed", "true")
        expect(get("#catalogShell")).to_be_visible()
        expect(get("#workList")).to_be_hidden()
        get("#showWorks").click()

        get("#workAid").select_option("words")
        expect(get("#workCount")).to_contain_text("of 83 works")
        expect(page).to_have_url(re.compile(r"#works\?aid=words$"))
        get("#workReset").click()
        query.fill("Behemoth")
        expect(get('#workList a[href="#work/behemoth"]')).to_be_visible()
        get("#workReset").click()

        # A subject, form and theme narrow the title search together.
        titles = get("#workList a strong")
        get("#workSubject").select_option("stage")
        get("#workSort").select_option("author")
        expect(get("#workList a").first).to_contain_text("Edgar Allan Poe")
        get("#workForm").select_option("stage")
        expect(get('#workList a[href="#work/medea"]')).to_be_visible()
        get("#workTheme").select_option("Encounters and relationships")
        expect(titles).to_have_text(["The Bacchae", "Hamlet", "Macbeth"])
        query.fill("Hamlet")
        hamlet = get('#workList a[href="#work/hamlet"]')
        expect(hamlet).to_be_visible()
        expect(titles).to_have_text(["Hamlet"])
        filtered = page.url
        fits()
        assert "/data/works/stage.json" not in fetched
        hamlet.click()
        opened("Hamlet")
        if site:
            assert "/data/works/stage.json" in fetched
            assert "/data/works/hamlet.html" not in fetched

        # Step, press and click share a selection, and one Back exits the work.
        page.keyboard.press("Control+k")
        expect(get("#finder")).to_be_hidden()
        expect(mark(0)).to_have_attribute("aria-pressed", "true")
        get("#workNext").click()
        expect(mark(1)).to_have_attribute("aria-pressed", "true")
        mark(2).press("Enter")
        expect(mark(2)).to_have_attribute("aria-pressed", "true")
        expect(mark(2)).to_be_focused()
        expect(get("#workDetail")).to_contain_text("3.2.268")
        expect(page).to_have_url(re.compile(r"#work/hamlet\?mark=[a-z0-9-]+$"))
        shared = page.url
        mark(3).click()
        expect(mark(3)).to_have_attribute("aria-pressed", "true")
        expect(get("#workDetail")).to_contain_text("Claudius")
        expect(page).not_to_have_url(shared)
        fits()
        page.go_back()
        expect(reader).to_be_hidden()
        expect(page).to_have_url(filtered)
        expect(query).to_have_value("Hamlet")
        expect(hamlet).to_be_focused()
        expect(get("#workSubject")).to_have_value("stage")
        # Two quick clicks on Back close the work once and stay on the site.
        hamlet.click()
        opened("Hamlet")
        get("#workClose").evaluate("b => { b.click(); b.click(); }")
        expect(reader).to_be_hidden()
        page.wait_for_timeout(300)
        expect(page).to_have_url(filtered)
        get("#workReset").click()
        expect(query).to_have_value("")
        for select in ("#workSubject", "#workForm", "#workTheme"):
            expect(get(select)).to_have_value("")

        # Open the copied address from scratch and inspect its sources and plate.
        page.goto("about:blank")
        page.goto(shared)
        opened("Hamlet")
        expect(mark(2)).to_have_attribute("aria-pressed", "true")
        get("#workEvidence summary").first.click()
        expect(get("#workEvidence a").first).to_be_visible()
        fits()
        get("#workStudy").click()
        expect(page.frame_locator("#workPlate").locator("tbody button").first).to_be_visible()
        get("#workPlateClose").click()
        expect(get("#workPlate")).to_be_hidden()
        opened("Hamlet")
        get("#workClose").click()
        expect(reader).to_be_hidden()

        get("#searchAll").click()
        get("#query").fill("Hamlet")
        hit = get("#matches [data-hit]").filter(has=get(".hit-kind").filter(has_text="Work"))
        hit = hit.filter(has=page.get_by_text("Hamlet", exact=True))
        hit.click()
        opened("Hamlet")
        get("#workClose").click()
        expect(reader).to_be_hidden()

        expect(get("#query")).to_have_value("Hamlet")
        expect(hit).to_be_focused()
        get("#finder .close").click()

        # A complete journey through a book's aids works without a server.
        page.goto(base + "#work/ulysses")
        opened("Ulysses")
        get('[data-layer="atlas"]').click()
        get("#volumeSearch").fill("Eccles Street")
        get("#volumeSearch").press("Enter")
        expect(get("#volumeDetail")).to_contain_text("Eccles Street")
        get("#zoomInVolume").click()
        get("#volumeMatrix").click()
        expect(get("#volumeMatrix")).to_have_text("Show map")
        get("#volumeMatrix").click()
        expect(get("#volumeFigure")).to_contain_text("Natural Earth")
        if site:
            assert "/data/work-land.json" in fetched
        # Its households are too small for a tree, so they join the connections.
        expect(get('[data-layer="genealogy"]')).to_have_count(0)
        get('[data-layer="network"]').click()
        expect(get("#volumeFigure [tabindex='0']")).to_have_count(1)
        get("#volumeFigure [tabindex='0']").press("Home")
        get("#volumeNext").click()
        expect(get("#volumeIndex")).to_have_value("1")
        location = page.url
        expect(page).to_have_url(re.compile(r"#work/ulysses\?view=network&point=[a-z0-9-]+$"))
        for address in (location, location.replace("view=network", "view=genealogy")):
            page.goto("about:blank")
            page.goto(address)
            expect(get('[data-layer="network"]')).to_have_attribute("aria-pressed", "true")
            expect(get("#volumeIndex")).to_have_value("1")
        get('[data-layer="words"]').click()
        expect(get("#volumeIndex option")).to_have_count(18)
        get('[data-layer="chronology"]').click()
        fits()
        get("#volumeEvent").click()
        expect(reader).to_be_hidden()
        expect(page).to_have_url(re.compile(r"#ulysses-timeline\?event="))

        # A wide family keeps everyone and opens on the selected pair.
        page.goto(base + "#work/pride-and-prejudice?view=genealogy")
        opened("Pride and Prejudice")
        expect(get("#volumeFigure [data-person]")).to_have_count(30)
        expect(get("#volumeFigure")).to_contain_text("Lydia")
        for person in get("#volumeFigure [data-person='on']").all():
            expect(person).to_be_in_viewport()
        whole = get("#volumeWhole")
        expect(whole).to_have_text("Whole family · 30 people")
        whole.click()
        assert get("#volumeFigure").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
        fits()

        # Views drawn for one work open first and follow a person onward.
        page.goto(base + "#work/the-wire-season-5")
        opened("The Wire · Season 5")
        expect(get('[data-layer="power"]')).to_have_attribute("aria-pressed", "true")
        expect(get("#volumeDetail h3")).to_have_text("Proposition Joe")
        expect(get("#volumeFigure")).to_contain_text("Season 5 enlarged")
        get("#volumeSearch").fill("Daniels commissioner S5E10")
        get("#volumeSearch").press("Enter")
        expect(get("#volumeDetail")).to_contain_text("in the same episode")
        get(".volume-related button").filter(has_text="Next · Stan Valchek").click()
        expect(get("#volumeDetail h3")).to_have_text("Stan Valchek")
        get("#volumeFigure [data-point='0']").click()
        expect(get("#volumeDetail h3")).to_have_text("Clarence Royce")
        fits()
        page.goto(base + "#work/war-and-peace")
        opened("War and Peace")
        get("#volumeSearch").fill("Andrew falls at Austerlitz")
        get("#volumeSearch").press("Enter")
        expect(get("#volumeFigure [tabindex='0']")).to_be_in_viewport()
        get(".volume-related button").filter(has_text="Carried by Kutuzov’s letter").click()
        expect(get("#volumeDetail h3")).to_have_text("Andrew is given up for dead")
        expect(page).to_have_url(re.compile(r"#work/war-and-peace\?view=lives&point=[a-z0-9-]+$"))
        fits()

        # A reading with a companion map opens on it and leads to its volume.
        page.goto(base + "#work/voyage-of-the-dawn-treader")
        opened("The Voyage of the Dawn Treader")
        expect(get('[data-layer="paths"]')).to_have_attribute("aria-pressed", "true")
        expect(get("#volumeDetail h3")).to_have_text("Reepicheep")
        expect(get("#volumeFigure img")).to_have_attribute("alt", re.compile("Dark Island"))
        assert get("#volumeSheet").count() == 0
        fits()
        get("#workOpen").click()
        expect(page).to_have_url(re.compile("#narnia"))
        expect(get("#books .vol-row.selected")).to_contain_text("The Voyage of the Dawn Treader")

        page.goto(base + "#work/stonewielder?view=paths")
        opened("Stonewielder")
        get("#volumeSearch").fill("Blues")
        get("#volumeSearch").press("Enter")
        expect(get("#volumeDetail h3")).to_have_text("Blues")
        expect(get("#volumeDetail")).to_contain_text("Break ·")
        expect(get("#volumeFigure img")).to_be_visible()
        tower = get(".volume-stops button").filter(has_text="Sky Tower")
        tower.click()
        expect(tower).to_have_attribute("aria-pressed", "true")
        expect(get("#volumeFigure img")).to_have_attribute("alt", "Blues · Sky Tower")
        expect(page).to_have_url(re.compile(r"#work/stonewielder\?view=paths&point=[a-z0-9-]+&stop=3$"))
        get("#volumeRegion").click()
        expect(get("#volumeRegion")).to_have_text("Tower Sea")
        expect(get("#volumeFigure img")).to_be_visible()
        fits()
        get("#volumePath").click()
        expect(reader).to_be_hidden()
        page.wait_for_function("() => _MR.data.id === 'malazan' && _MR.routes[_MR.activeRoute]?.name === 'Blues'")

        # Reach the two existing readers through their new work records.
        page.goto(base + "#work/piranesi")
        opened("Piranesi")
        get("#workOpen").click()
        expect(get("#visitEvidence")).to_contain_text("Departure")
        assert unquote(urlsplit(page.url).fragment) == "piranesi?visit=pages/departure"
        page.goto(base + "#work/bible-gen")
        opened("Genesis")
        get("#workOpen").click()
        bible = page if site else page.frame_locator("#bibleDialog iframe")
        expect(bible.locator("#reference")).to_contain_text("Genesis 1:1")
        assert not errors, errors


def audit(browser, standalone):
    # Keep the complete sweep separate from the short navigation checks.
    with browser.new_context(viewport={"width": 390, "height": 844}, offline=True) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(standalone.resolve().as_uri())
        page.wait_for_selector("#workList a")
        totals = page.evaluate("""async () => {
            const get = selector => document.querySelector(selector);
            const {index, sections} = JSON.parse(get("#works-data").textContent);
            let count = 0, views = 0, listed = 0;
            for (const {subject, id, title} of index.entries) {
                const work = sections[subject].records[id];
                await _MR.openWork(id, {fromHash: true});
                const reader = get("#workReader");
                if (!reader.open || get("#workTitle").textContent !== title ||
                    !get("#workEvidence") || !get(".work-field")?.textContent.trim() ||
                    (!work.marks && !get("#workOpen")) || (work.plate && !get("#workStudy")))
                    throw Error("Incomplete reader for " + id);
                if (work.basis) {
                    if (!get(".volume-listed") || !get(".work-jottings li") || get("#volumePlates svg, #workFigure") ||
                        !get("#volumePlates ol li") || reader.scrollWidth > reader.clientWidth + 1)
                        throw Error("Reading list entry shows a figure or lacks its notes: " + id);
                    listed++;
                    continue;
                }
                for (const tab of document.querySelectorAll("#volumePlates [data-layer]")) {
                    tab.click();
                    const view = tab.dataset.layer;
                    const figure = get("#volumeFigure");
                    if (!figure.querySelector('svg [tabindex="0"]') ||
                        !get("#volumeDetail .volume-cites").textContent.trim() || !get("#volumeIndex").length ||
                        reader.scrollWidth > reader.clientWidth + 1)
                        throw Error("Invalid or clipped " + view + " for " + id);
                    views++;
                }
                get("#workEvidence").open = true;
                for (const [i, mark] of (work.marks || []).entries()) {
                    get('#workFigure [data-mark="' + i + '"]').dispatchEvent(new MouseEvent("click", {bubbles: true}));
                    if (!get("#workDetail").textContent.includes(mark[2]) ||
                        location.hash !== "#work/" + id + "?mark=" + work.keys[i])
                        throw Error("Missing mark " + id + " / " + i);
                    count++;
                }
                if (reader.scrollWidth > reader.clientWidth + 1) throw Error("Clipped work " + id);
            }
            return [index.entries.length, count, listed, views];
        }""")
        assert totals[:3] == [694, 1544, 43] and totals[3] >= 3 * 651, totals
        assert not errors, errors
        print("Checked %d work readers, %d selections, %d listed works and %d views." % tuple(totals))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, required=True, help="Full site directory")
    parser.add_argument("--standalone", type=Path, required=True, help="Single-file atlas")
    parser.add_argument("--audit", action="store_true", help="Open every work and selection at phone width")
    args = parser.parse_args()
    if not (args.site / "index.html").is_file() or not args.standalone.is_file():
        parser.error("Expected a site containing index.html and a standalone HTML file")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        for source in (args.site, args.standalone):
            for width in (1360, 390):
                check(browser, source.resolve(), width)
        if args.audit:
            audit(browser, args.standalone)
        browser.close()
    print("Works catalogue checks passed.")
