"""Exercise the library, its figures and studies, and earlier work addresses in both full builds."""
import argparse
import json
from pathlib import Path
import re
from shutil import which
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, source, width):
    site = source.is_dir()
    phone = width < 720
    print("Checking library", "site" if site else "standalone", width, flush=True)
    errors, fetched = [], []

    def serve(route):
        # Only the site may request resources. No web server or external network.
        url = urlsplit(route.request.url)
        if site and url.netloc == "mythograph.test":
            file = (source / unquote(url.path).lstrip("/")).resolve()
            if file.is_relative_to(source) and file.is_file():
                fetched.append(url.path)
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
        query, entries, reader = get("#catalogFilter"), get("#shelves .holding"), get("#workReader")
        status, notice = get("#catalogMatchCount"), get("#libraryNotice")

        def fits():
            panes = get("html, #library, #libraryBar, #shelves, #workReader, #workArticle, #volumePlates")
            clipped = panes.evaluate_all(
                """els => els.filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
                    .map(e => [e.id || e.tagName, e.clientWidth, e.scrollWidth])"""
            )
            assert not clipped, (page.url, clipped)
            hidden = get("#shelves .holding-parts").evaluate_all(
                """els => els.filter(e => e.clientHeight && e.scrollHeight > e.clientHeight + 2)
                    .map(e => e.textContent)"""
            )
            assert not hidden, (page.url, "sheet links cut off", hidden)
            if not phone or not get("#library").is_visible():
                return
            small = get("#library :is(a, button, input, select)").evaluate_all(
                """els => els.filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 43.5)
                    .map(e => [e.id, e.textContent.trim().slice(0, 30), e.getBoundingClientRect().height])"""
            )
            assert not small, (page.url, small)

        def visit(fragment):
            # A pasted address starts afresh, with no page behind it.
            page.goto("about:blank")
            page.goto(base + fragment)

        def fragment():
            return unquote(urlsplit(page.url).fragment)

        def all_batches(total):
            more = get("#catalogMore")
            expect(entries).to_have_count(min(48, total))
            for start in range(48, total, 36):
                more.evaluate("button => button.click()")
                expect(entries).to_have_count(min(start + 36, total))
            expect(more).to_be_hidden()

        # The library is one list. Everything in it has a picture of its own.
        page.goto(base)
        expect(entries.first).to_be_visible()
        library = page.evaluate("""() => _MR.libraryEntries().map(e => ({id: e.id, title: e.title, kinds: [...e.kinds],
            shelf: e.category, sheets: (e.sheets || []).length, works: e.works}))""")
        expect(entries).to_have_count(48)
        assert len(library) == len({e["title"] + str(e["sheets"] > 0) + e["kinds"][0] for e in library})
        for gone in ("All works", "Reading list"):
            expect(get("#library")).not_to_contain_text(gone)
        kinds = {k for e in library[:6] for k in e["kinds"]}
        assert {"map", "figure", "study", "bible"} <= kinds, "the first plates show each kind"
        if site:
            # Only plates near the window load, and the index of old addresses waits.
            page.wait_for_load_state("networkidle")
            plates = [p for p in fetched if p.startswith("/thumbs/")]
            assert 4 <= len(plates) < len(library) / 2, plates
            data = [p for p in fetched if p.startswith("/data/")]
            assert set(data) <= {"/data/manifest.json"}, data
            for image in get("#shelves img").all()[:4]:
                # A phone's fourth plate can be outside the lazy-load margin.
                image.scroll_into_view_if_needed()
                if image.get_attribute("data-plate"):
                    expect(image).to_have_attribute("src", re.compile(r"^blob:"))
                assert image.evaluate("i => i.decode().then(() => i.naturalWidth > 100)")
        else:
            page.wait_for_function("""() => {
                const seen = [...document.querySelectorAll('#library canvas')].filter(c => c.getBoundingClientRect().top < innerHeight);
                return seen.length && seen.every(c => c.width > 150 && c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data[3]);
            }""")
        fits()
        expect(get(".ways button span")).to_have_text(["14", "40", "58", "12", "73"])
        for title, address in [("The Wire", "the-wire-season-1"), ("War and Peace", "war-and-peace"), ("Piranesi", "piranesi")]:
            get("#featureChoice button").filter(has_text=title).click()
            expect(get("#featureLink")).to_have_attribute("href", "#work/" + address)
            expect(get("#featureLink")).to_contain_text("?")
        expect(get("#shelves .holding-parts")).to_have_count(48)
        expect(get("#shelves .holding-question")).to_have_count(48)
        get("#catalogMore").evaluate("button => button.scrollIntoView()")
        expect(entries).to_have_count(84)
        later = entries.nth(64).locator("a").first
        later.click()
        expect(get("main")).to_be_visible()
        page.go_back()
        expect(later).to_be_focused()
        expect(later).to_be_in_viewport()
        get("#openVisualStudies").click()
        expect(entries).to_have_count(12)
        get("#catalogReset").click()
        get("#catalogScope [data-scope=all]").click()
        expect(get("#shelves [data-work]").first).to_be_visible()
        assert fragment() == "library?scope=all"
        query.fill("radio and screen credits")
        expect(entries).to_have_count(1)
        expect(entries.locator("a")).to_have_attribute("href", "#work/kay-editorial-radio-and-screen-credits")
        expect(entries.locator(".plate")).to_have_count(0)
        entries.locator("a").click()
        expect(notice).to_contain_text("Guy Gavriel Kay’s editorial, radio and screen credits")
        expect(notice).to_be_in_viewport()
        notice.locator("button").click()
        get("#catalogReset").click()
        get("#viewMode [data-mode=index]").click()
        all_batches(694)
        assert len(set(entries.evaluate_all("els => els.map(e => e.dataset.work)"))) == 694
        get("#viewMode [data-mode=subject]").click()
        expect(get(".shelf h2").first).to_have_css("position", "sticky")
        fits()
        get("#catalogScope [data-scope=library]").click()
        get("#viewMode [data-mode=plates]").click()

        # Kinds, shelves and words narrow the same list and stay in the address.
        names = get("#shelves strong")
        for button in get("#kinds button:not([hidden])").all()[1:]:
            kind = button.get_attribute("data-kind")
            button.click()
            count = sum(kind in e["kinds"] for e in library)
            assert count
            all_batches(count)
            expect(button).to_have_attribute("aria-pressed", "true")
            expect(status).to_have_text(f"{count} of {len(library)}")
            assert fragment() == "library?kind=" + kind
        # A family tree among several figures of one work opens at the tree.
        get('#kinds [data-kind="tree"]').click()
        tree = get('#shelves > li:has(strong:text-is("The Mahābhārata"))')
        expect(tree.locator(".holding-kind")).to_have_text("Figure · House of Kuru")
        tree.locator("a").first.click()
        expect(get('#volumePlates [data-layer="house"]')).to_have_attribute("aria-pressed", "true")
        get("#workClose").click()
        expect(tree.locator("a").first).to_be_focused()
        assert fragment() == "library?kind=tree"
        get('#kinds [data-kind="map"]').click()
        get("#categories").select_option("Fantasy")
        count = sum("map" in e["kinds"] and e["shelf"] == "Fantasy" for e in library)
        all_batches(count)
        query.fill("tolkien")
        expect(names).to_have_text(["The Lord of the Rings"])
        assert fragment() == "library?kind=map&shelf=Fantasy&q=tolkien"
        fits()
        visit("#" + fragment())
        expect(names).to_have_text(["The Lord of the Rings"])
        expect(query).to_have_value("tolkien")
        query.fill("no such book")
        expect(status).to_have_text("Nothing in the library matches.")
        get("#catalogReset").click()
        expect(entries).to_have_count(48)
        expect(query).to_be_focused()
        assert fragment() == ""
        # A region of a map, a part of a series and a person's work are all ways in.
        for words, title in (("Mordor", "The Lord of the Rings"), ("wire season 3", "The Wire"), ("Kate Chopin", "The Story of an Hour")):
            query.fill(words)
            expect(names.first).to_have_text(title)
        query.fill("radio and screen credits")
        expect(entries).to_have_count(0)
        # A name from inside a sheet carries over to the search.
        query.fill("Barad-dûr")
        expect(entries).to_have_count(0)
        fits()
        get("#catalogDeeper").click()
        expect(get("#query")).to_have_value("Barad-dûr")
        expect(get("#matches [data-hit]").first).to_contain_text("Barad-dûr")
        get("#finder .close").click()
        get("#catalogReset").click()

        # The index lists the same entries by title.
        get('#viewMode [data-mode="index"]').click()
        all_batches(len(library))
        listed = [re.sub(r"^(The|An?) ", "", t) for t in names.all_text_contents()]
        titles = [re.sub(r"^(The|An?) ", "", e["title"]) for e in library]
        ordered = page.evaluate("""titles => titles.sort(
            new Intl.Collator("en", {numeric: true, sensitivity: "base"}).compare)""", titles)
        assert listed == ordered, (listed[:8], ordered[:8])
        assert listed.index("Adventurous Simplicissimus") < listed.index("Ægypt Cycle") < listed.index("Aeneid")
        fits()
        visit("#library?view=index")
        expect(get('#viewMode [data-mode="index"]')).to_have_attribute("aria-pressed", "true")
        get('#viewMode [data-mode="plates"]').click()

        # The keyboard opens a figure, moves in it, and returns to the same plate.
        get('#kinds [data-kind="figure"]').click()
        wire = get('#shelves > li:has(strong:text-is("The Wire")) > a')
        get("#viewMode button").last.focus()
        for _ in range(20):
            page.keyboard.press("Tab")
            if wire.evaluate("a => a === document.activeElement"):
                break
        expect(wire).to_be_focused()
        assert wire.evaluate("a => getComputedStyle(a).outlineStyle !== 'none' && parseFloat(getComputedStyle(a).outlineWidth) > 1")
        page.keyboard.press("Enter")
        expect(get("#workTitle")).to_contain_text("The Wire")
        page.keyboard.press("Escape")
        expect(reader).to_be_hidden()
        expect(wire).to_be_focused()
        assert fragment() == "library?kind=figure"
        # Two quick clicks on Back close the figure once and stay on the site.
        wire.click()
        expect(reader).to_be_visible()
        get("#workClose").evaluate("b => { b.click(); b.click(); }")
        expect(reader).to_be_hidden()
        page.wait_for_timeout(300)
        assert fragment() == "library?kind=figure"
        get("#catalogReset").click()

        # Every figure: its parts, its views, and a first selection with sources.
        for entry in [e for e in library if "figure" in e["kinds"]]:
            for work, _ in entry["works"]:
                visit("#work/" + work)
                expect(reader).to_be_visible()
                tabs = get("#volumePlates [data-layer]")
                for i in range(max(1, tabs.count())):
                    if tabs.count():
                        tabs.nth(i).click()
                        expect(tabs.nth(i)).to_have_attribute("aria-pressed", "true")
                    expect(get('#volumeFigure svg [tabindex="0"]')).to_have_count(1)
                    expect(get("#volumeDetail .volume-cites a").first).to_be_visible()
                    if get("#volumeNext").is_disabled():
                        continue
                    before = get("#volumeDetail").inner_text()
                    get("#volumeNext").click()
                    expect(get("#volumeDetail")).not_to_have_text(before)
                    assert re.fullmatch(r"work/" + work + r"\?view=[a-z-]+&point=[a-z0-9-]+", fragment()), fragment()
                    fits()
                if len(entry["works"]) > 1:
                    expect(get(".work-parts a")).to_have_count(len(entry["works"]))
                    expect(get(".work-parts [aria-current]")).to_have_attribute("href", "#work/" + work)

        visit("#work/the-wire-season-5")
        expect(get("#volumeDetail h2")).to_have_text("Proposition Joe")
        expect(get("#volumeFigure")).to_contain_text("Season 5 enlarged")
        expect(get("#volumeFigure [data-point] text")).to_have_count(33)
        get("#volumeSearch").fill("Daniels commissioner S5E10")
        get("#volumeSearch").press("Enter")
        expect(get("#volumeDetail")).to_contain_text("in the same episode")
        get(".volume-related button").filter(has_text="Next · Stan Valchek").click()
        expect(get("#volumeDetail h2")).to_have_text("Stan Valchek")
        shared = fragment()
        get("#volumeFigure [data-point='0']").click()
        expect(get("#volumeDetail h2")).to_have_text("Clarence Royce")
        visit("#" + shared)
        expect(get("#volumeDetail h2")).to_have_text("Stan Valchek")
        get(".work-parts a").first.click()
        expect(get("#workTitle")).to_have_text("The Wire · Season 1")
        assert fragment() == "work/the-wire-season-1"
        get("#workClose").click()
        expect(reader).to_be_hidden()

        visit("#work/war-and-peace")
        get("#volumeSearch").fill("Andrew falls at Austerlitz")
        get("#volumeSearch").press("Enter")
        expect(get("#volumeFigure [tabindex='0']")).to_be_in_viewport()
        get(".volume-related button").filter(has_text="Carried by Kutuzov’s letter").click()
        expect(get("#volumeDetail h2")).to_have_text("Andrew is given up for dead")
        assert re.fullmatch(r"work/war-and-peace\?view=lives&point=[a-z0-9-]+", fragment()), fragment()
        # An address for a view that is gone still opens the figure.
        visit("#work/war-and-peace?view=timeline&point=abc123")
        expect(get("#volumeDetail h2")).to_be_visible()

        # Every study opens at its own place, also from a work it covers.
        plate = page.frame_locator("#workPlate")
        for entry in [e for e in library if "study" in e["kinds"] and e["works"]]:
            for work, _, *section in entry["works"]:
                visit("#work/" + work)
                page.wait_for_function("() => !/^#work/.test(location.hash)")
                address = "study/" + entry["id"] + ("?at=" + work if section else "")
                if not fragment().startswith("study/"):
                    # A sheet or Bible book takes precedence. Keep the study accessible.
                    if work == "bible-act":
                        bible = page if site else page.frame_locator("#bibleDialog iframe")
                        expect(bible.locator("#reference")).to_contain_text("Acts 1:1", timeout=20000)
                    else:
                        expect(get("main")).to_be_visible()
                    visit("#" + address)
                expect(plate.locator("h1")).to_be_visible()
                assert fragment() == address, fragment()
                get("#workPlateClose").click()
                expect(get("#workPlateDialog")).to_be_hidden()
                assert fragment() == ""
        visit("#study/natural-histories?at=annals-tacitus")
        expect(plate.locator("#species")).to_be_in_viewport()
        visit("")
        query.fill("Hamlet")
        # The play has both a cutaway and a separate close reading.
        study = get('#shelves a[href="#study/hamlet"]')
        expect(get('#shelves a[href$="#elsinore"]')).to_be_visible()
        study.click()
        expect(plate.locator("tbody button").first).to_be_visible()
        assert fragment() == "study/hamlet"
        page.go_back()
        expect(get("#workPlateDialog")).to_be_hidden()
        assert fragment() == "library?q=Hamlet"
        expect(study).to_be_focused()

        # Search finds figures and studies, and offers nothing that is not there.
        page.keyboard.press("Control+k")
        get("#query").fill("Hamlet")
        hit = get("#matches [data-hit]").filter(has=get(".hit-kind").filter(has_text="Study")).first
        hit.click()
        expect(get("#workPlateTitle")).to_contain_text("Hamlet")
        get("#workPlateClose").click()
        expect(get("#workPlateDialog")).to_be_hidden()
        if not get("#query").is_visible():
            page.keyboard.press("Control+k")
        get("#query").fill("The Wire Season 4")
        get("#matches [data-hit]").first.click()
        expect(get("#workTitle")).to_have_text("The Wire · Season 4")
        get("#workClose").click()
        if not get("#query").is_visible():
            page.keyboard.press("Control+k")
        get("#query").fill("radio and screen credits")
        page.wait_for_timeout(400)
        expect(get("#matches .hit-kind").filter(has_text=re.compile("^(Work|Figure|Study)$"))).to_have_count(0)
        get("#finder .close").click()

        # Earlier addresses for a sheet, at its volume, visit, journey and stop.
        visit("#work/voyage-of-the-dawn-treader")
        expect(get("#books .vol-row.selected")).to_contain_text("The Voyage of the Dawn Treader")
        assert fragment() == "narnia"
        visit("#work/piranesi")
        expect(get("#visitEvidence")).to_contain_text("Departure")
        assert fragment() == "piranesi?visit=pages/departure"
        visit("#work/stonewielder?view=paths&point=jx68d9&stop=3")
        page.wait_for_function("() => _MR.data?.id === 'malazan' && _MR.routes[_MR.activeRoute]?.name === 'Blues'")
        expect(get("main")).to_contain_text("Stop 3 of 3")
        expect(get("main .scrub-meta")).to_contain_text("Sky Tower")
        assert fragment() == "malazan"
        visit("#work/ulysses?view=network&point=abc")
        page.wait_for_function("() => _MR.data?.title === 'Ulysses'")
        visit("#work/bible-tob")
        bible = page if site else page.frame_locator("#bibleDialog iframe")
        expect(bible.locator("#reference")).to_contain_text("Tobias 1:1", timeout=20000)

        # A work without a visual says so, once, and points to its notes.
        visit("#work/kay-editorial-radio-and-screen-credits?view=atlas")
        expect(notice).to_contain_text("has no visual in the library")
        expect(notice.locator("b")).to_contain_text("radio and screen credits")
        expect(notice.locator("a")).to_have_attribute("href", re.compile(
            r"^https://github\.com/spincyc/mythograph/blob/main/docs/readings/kayextras\.md#reading-406$"))
        assert fragment() == ""
        fits()
        notice.locator("button").click()
        expect(notice).to_be_hidden()
        visit("#work/no-such-work")
        expect(notice).to_contain_text("names no work in the library")
        for old in ("#works?subject=stage&form=stage&page=2", "#atlases", "#works"):
            visit(old)
            expect(entries).to_have_count(48)
            expect(reader).to_be_hidden()
            assert fragment() == "", old
        # The same journeys work without loading the page again.
        page.evaluate("location.hash = '#work/kay-editorial-radio-and-screen-credits'")
        expect(notice).to_contain_text("Guy Gavriel Kay’s editorial, radio and screen credits")
        page.evaluate("location.hash = '#work/the-moonstone'")
        page.wait_for_function("() => _MR.data?.id === 'the-moonstone' && location.hash === '#the-moonstone'")
        page.evaluate("location.hash = '#work/hamlet'")
        page.wait_for_function("() => _MR.data?.id === 'elsinore' && location.hash === '#elsinore'")
        page.evaluate("location.hash = '#study/hamlet'")
        expect(plate.locator("h1")).to_be_visible()
        assert not errors, errors
        if site:
            assert not [p for p in fetched if re.search(r"/data/(?:works|plates)\b|work-land", p)], fetched


def audit(browser, standalone):
    # Keep the complete sweep separate from the short navigation checks.
    with browser.new_context(viewport={"width": 390, "height": 844}, offline=True, reduced_motion="reduce") as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(standalone.resolve().as_uri())
        page.wait_for_selector("#shelves a")
        totals = page.evaluate("""async () => {
            const $ = id => document.getElementById(id);
            const { links, figures, studies } = JSON.parse($("works-data").textContent);
            const counts = { sheet: 0, bible: 0, figure: 0, study: 0, withdrawn: 0 };
            const go = async id => {
                history.replaceState(null, "", "#work/" + id);
                await _MR.workRoute(_MR.parseHashRoute());
            };
            for (const [id, link] of Object.entries(links.works)) {
                await go(id);
                if (link.sheet) {
                    if (_MR.data?.id !== link.sheet) throw Error(id + " opened " + _MR.data?.id);
                    if (link.book && !link.visit && !_MR.selectedBooks.some(b => b.title === link.book)) throw Error(id + " lost its volume");
                    counts.sheet++;
                } else if (link.bible) {
                    if (!$("bibleDialog").open) throw Error(id + " did not open");
                    counts.bible++;
                } else {
                    if ($("libraryNotice").hidden || !$("libraryNotice").textContent.includes(link.title)) throw Error(id + " has no notice");
                    counts.withdrawn++;
                }
            }
            for (const entry of _MR.libraryEntries()) for (const [id] of entry.works || []) {
                if (links.works[id]) continue;
                await go(id);
                if (!$(entry.kind === "figure" ? "workReader" : "workPlateDialog").open) throw Error(id + " did not open");
                counts[entry.kind]++;
            }
            return counts;
        }""")
        assert sum(totals.values()) == 694, totals
        assert not errors, errors
        print("Opened every earlier work address:", json.dumps(totals))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, required=True, help="Full site directory")
    parser.add_argument("--standalone", type=Path, required=True, help="Single-file atlas")
    parser.add_argument("--audit", action="store_true", help="Open every earlier work address at phone width")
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
    print("Library checks passed.")
