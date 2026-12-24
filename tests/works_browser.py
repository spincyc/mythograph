"""Exercise the redesigned landing page, editorial metadata, short deep links, and earlier work addresses in both full builds."""
import argparse
import json
import os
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
        query, entries = get("#catalogFilter"), get("#shelves .holding")
        status, notice = get("#catalogMatchCount"), get("#libraryNotice")

        def fits():
            panes = get("html, #library, #libraryBar, #shelves")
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

        def all_batches(total, step=48):
            more = get("#catalogMore")
            expect(entries).to_have_count(min(step, total))
            for start in range(step, total, step):
                more.evaluate("button => button.click()")
                expect(entries).to_have_count(min(start + step, total))
            expect(more).to_be_hidden()

        # Landing page opens clean with exact banner copy and zero retired features.
        page.goto(base)
        expect(entries.first).to_be_visible()
        expect(get(".banner-copy h1")).to_have_text("An atlas of imaged worlds")
        expect(get("#featured")).to_have_count(0)
        expect(get("#openCompare")).to_have_count(0)
        expect(get("#openVisualStudies")).to_have_count(0)
        library = page.evaluate("""() => _MR.libraryEntries().map(e => ({
            id: e.id, title: e.title, author: e.authorGroup, genre: e.genre,
            year: e.year, cert: e.cert, certRank: e.certRank,
            kinds: [...e.kinds], sheets: (e.sheets || []).length
        }))""")
        expect(entries).to_have_count(48)
        assert not any(k in {"figure", "study"} for e in library for k in e["kinds"]), "retired kinds must not appear"
        # Default landing page sorts by certification highest-first with visible full-text seal badges.
        full_text_count = sum(1 for e in library if e["cert"] == "full-text")
        assert full_text_count >= 7, full_text_count
        expect(get("#sortBy")).to_have_value("certification")
        expect(get("#corpusStats")).to_contain_text(f"{full_text_count} full-text certified")
        first_certs = entries.evaluate_all("els => els.map(e => e.dataset.cert)")
        assert first_certs[:full_text_count] == ["full-text"] * full_text_count, first_certs[:full_text_count + 3]
        expect(get("#shelves .cert-badge.cert-full-text")).to_have_count(full_text_count)
        expect(get("#shelves .cert-badge.cert-full-text").first).to_be_visible()
        expect(get("#shelves .cert-badge.cert-full-text").first).to_contain_text("Full-text")
        if site:
            page.wait_for_load_state("networkidle")
            plates = [p for p in fetched if p.startswith("/thumbs/")]
            min_plates = 3 if width < 600 else 4
            assert min_plates <= len(plates) < len(library) / 2, plates
            data = [p for p in fetched if p.startswith("/data/")]
            assert set(data) <= {"/data/manifest.json"}, data
            for image in get("#shelves img").all()[:4]:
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
        expected_nav = page.evaluate("""() => [
            String(atlasData.catalogue.tours),
            String(atlasData.catalogue.themes),
            String(atlasData.bible.length),
        ]""")
        assert all(int(n) > 0 for n in expected_nav), expected_nav
        expect(get(".library-nav .nav-count")).to_have_text(expected_nav)
        expect(get("#shelves .holding-parts")).to_have_count(48)
        expect(get("#shelves .holding-question")).to_have_count(48)

        # Pagination and Back focus restoration.
        get("#catalogMore").evaluate("button => button.scrollIntoView()")
        expect(entries).to_have_count(96)
        later = entries.nth(64).locator("a").first
        later.click()
        expect(get("main")).to_be_visible()
        page.go_back()
        expect(later).to_be_focused()
        expect(later).to_be_in_viewport()

        # Scope toggle to all 694 works & research-only notice.
        get("#catalogScope [data-scope=all]").click()
        expect(get("#shelves [data-work]").first).to_be_visible()
        assert fragment() == "/all"
        query.fill("radio and screen credits")
        expect(entries).to_have_count(1)
        expect(entries.locator("a")).to_have_attribute("href", "#work/kay-editorial-radio-and-screen-credits")
        expect(entries.locator(".plate")).to_have_count(0)
        entries.locator("a").click()
        expect(notice).to_contain_text("Guy Gavriel Kay’s editorial, radio and screen credits")
        expect(notice).to_be_in_viewport()
        notice.locator("button").click()
        get("#catalogReset").click()
        assert fragment() == ""

        # Grouping by Certification, Author, Era (with earliest BCE sort), Genre, and filtering by cert + short deep links.
        get("#groupBy").select_option("certification")
        assert fragment() == "/by/certification"
        expect(get(".shelf-head h2").first).to_have_text("Full-text certified")
        expect(get("#jumpBar button").first).to_contain_text("Full-text")
        expect(get(".shelf-head").first).to_have_css("position", "sticky")
        fits()
        visit("#/by/certification")
        expect(get("#groupBy")).to_have_value("certification")
        expect(get(".shelf-head h2").first).to_have_text("Full-text certified")
        fits()

        get("#groupBy").select_option("none")
        get("#certFilter").select_option("full-text")
        assert fragment() == "/cert/full-text"
        expect(entries).to_have_count(full_text_count)
        expect(get("#shelves .cert-badge.cert-full-text")).to_have_count(full_text_count)
        fits()
        visit("#/cert/full-text")
        expect(get("#certFilter")).to_have_value("full-text")
        expect(entries).to_have_count(full_text_count)
        fits()
        get("#catalogReset").click()
        assert fragment() == ""

        get("#groupBy").select_option("author")
        assert fragment() == "/by/author"
        expect(get("#jumpBar button").first).to_have_text("A")
        expect(get(".shelf-head").first).to_have_css("position", "sticky")
        fits()

        get("#groupBy").select_option("date")
        get("#sortBy").select_option("date-asc")
        assert fragment() == "/by/date/sort/date-asc"
        expect(get("#shelves strong").first).to_contain_text("Gilgamish")

        get("#groupBy").select_option("genre")
        get("#categories").select_option("Fantasy")
        get('#kinds [data-kind="map"]').click()
        query.fill("tolkien")
        names = get("#shelves strong")
        expect(names).to_have_text(["The Lord of the Rings"])
        deep = fragment()
        assert deep == "/by/genre/sort/date-asc/genre/fantasy/kind/map/q/tolkien", deep
        fits()
        visit("#" + deep)
        expect(names).to_have_text(["The Lord of the Rings"])
        expect(query).to_have_value("tolkien")
        expect(get("#groupBy")).to_have_value("genre")
        expect(get("#sortBy")).to_have_value("date-asc")

        # Empty-match state, Reset filters, and deeper global search handoff.
        query.fill("no such book")
        expect(status).to_have_text("Nothing in the library matches.")
        get("#catalogReset").click()
        expect(entries).to_have_count(48)
        expect(query).to_be_focused()
        assert fragment() == ""
        for words, title in (("Mordor", "The Lord of the Rings"), ("wire season 3", "The Wire"), ("Kate Chopin", "The Story of an Hour")):
            query.fill(words)
            expect(names.first).to_have_text(title)
        query.fill("Barad-dûr")
        expect(entries).to_have_count(0)
        fits()
        get("#catalogDeeper").click()
        expect(get("#query")).to_have_value("Barad-dûr")
        expect(get("#matches [data-hit]").first).to_contain_text("Barad-dûr")
        get("#finder .close").click()
        get("#catalogReset").click()

        # Dense list view verifies default certification order AND switching to title A-Z order.
        get('#viewMode [data-mode="list"]').click()
        assert fragment() == "/view/list"
        all_batches(len(library), step=80)
        fits()
        listed_cert = [re.sub(r"^(The|An?) ", "", t) for t in names.all_text_contents()]
        expected_cert = page.evaluate("""items => [...items]
            .sort((a, b) => (b.certRank - a.certRank) ||
                new Intl.Collator("en", {numeric: true, sensitivity: "base"}).compare(
                    a.title.replace(/^(?:An?|The) /i, ""), b.title.replace(/^(?:An?|The) /i, "")))
            .map(e => e.title.replace(/^(?:An?|The) /i, ""))""", library)
        assert listed_cert == expected_cert
        page.evaluate("document.getElementById('library').scrollTop = 0")
        get("#sortBy").select_option("title")
        assert fragment() == "/sort/title/view/list"
        all_batches(len(library), step=80)
        listed = [re.sub(r"^(The|An?) ", "", t) for t in names.all_text_contents()]
        titles = [re.sub(r"^(The|An?) ", "", e["title"]) for e in library]
        ordered = page.evaluate("""titles => titles.sort(
            new Intl.Collator("en", {numeric: true, sensitivity: "base"}).compare)""", titles)
        assert listed == ordered
        get("#catalogReset").click()
        get('#viewMode [data-mode="grid"]').click()

        # Earlier addresses for a sheet, at its volume, visit, journey, stop, and Bible book.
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
        assert fragment() == "malazan?visit=empire-03-blues/sky-tower"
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
            # The cards stand in the page before its script clears the address.
            expect(page, old).to_have_url(re.compile(r"^[^#]*$"))
            expect(entries).to_have_count(48)
        page.evaluate("location.hash = '#work/kay-editorial-radio-and-screen-credits'")
        expect(notice).to_contain_text("Guy Gavriel Kay’s editorial, radio and screen credits")
        page.evaluate("location.hash = '#work/the-moonstone'")
        page.wait_for_function("() => _MR.data?.id === 'the-moonstone' && location.hash === '#the-moonstone'")
        page.evaluate("location.hash = '#work/hamlet'")
        page.wait_for_function("() => _MR.data?.id === 'elsinore' && location.hash === '#elsinore'")

        assert not errors, errors
        if site:
            assert not [p for p in fetched if re.search(r"/data/(?:works|plates|figures|studies|comparisons)\b|work-land", p)], fetched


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
            const { links } = JSON.parse($("works-data").textContent);
            const counts = { sheet: 0, bible: 0, withdrawn: 0 };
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
            return counts;
        }""")
        expected_works = page.evaluate('() => Object.keys(JSON.parse(document.getElementById("works-data").textContent).links.works).length')
        assert sum(totals.values()) == expected_works and expected_works > 0, (totals, expected_works)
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
        chromium = os.environ.get("CHROMIUM") or which("chromium") or which("chromium-browser") or which("google-chrome")
        browser = pw.chromium.launch(executable_path=chromium)
        for source in (args.site, args.standalone):
            for width in (1360, 390):
                check(browser, source.resolve(), width)
        if args.audit:
            audit(browser, args.standalone)
        browser.close()
    print("Library checks passed.")
