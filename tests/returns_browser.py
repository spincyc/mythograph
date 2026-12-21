"""Check evidence, focus and history against the site and the single-file reader."""
import argparse
from pathlib import Path
from shutil import which
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, source, width):
    site = source.is_dir()
    errors = []
    with browser.new_context(viewport={"width": width, "height": 844},
                             reduced_motion="reduce", service_workers="block") as context:
        def serve(route):
            url = urlsplit(route.request.url)
            file = (source / unquote(url.path).lstrip("/")).resolve()
            if site and url.hostname == "mythograph.test" and file.is_relative_to(source) and file.is_file():
                return route.fulfill(path=file)
            errors.append(route.request.url)
            route.abort()

        context.route("http*://**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(12000)
        base = "http://mythograph.test/index.html" if site else source.as_uri()
        print("Checking returns", "site" if site else "standalone", width, flush=True)
        page.goto(base + "#iliad-genealogy?node=hector")
        get = page.locator

        def jump(suffix):
            page.evaluate("hash => {location.hash = hash}", suffix)

        def selected(key, id_, text):
            expect(get("#visitName")).to_contain_text(text)
            expect(get("#callout")).to_be_visible()
            expect(get("#hideVisit")).to_be_focused()
            assert page.evaluate("k => _MR.selectedDiagHit[k].id", key) == id_

        def delay_sheet(sheet):
            page.evaluate("""id => {
                const load = _MR.ensureWorldLoaded;
                window.resume = null;
                _MR.ensureWorldLoaded = world => {
                    if (world.id !== id) return load(world);
                    _MR.ensureWorldLoaded = load;
                    return new Promise(resolve => {
                        window.resume = () => resolve(load(world));
                    });
                };
            }""", sheet)

        def release_sheet():
            page.evaluate("""async () => {
                window.resume();
                await new Promise(resolve => requestAnimationFrame(resolve));
            }""")

        selected("node", "hector", "Hector")
        for invalid in ("#piranesi-concordance?item=gone",
                        "#iliad-genealogy?preset=gone&node=priam"):
            assert not page.evaluate("hash => _MR.openReading(hash)", invalid)
            selected("node", "hector", "Hector")
            assert page.url.endswith("?node=hector")

        page.evaluate("document.querySelector('[data-diag-node=priam]').click()")
        selected("node", "priam", "Priam")
        assert page.url.endswith("node=priam")
        page.go_back()
        selected("node", "hector", "Hector")
        jump("#iliad-genealogy?node=priam")
        selected("node", "priam", "Priam")
        expect(get("#atlasLiveRegion")).to_contain_text("Priam")
        page.evaluate('_MR.focusDiagramEntry({diagNode:"priam"})')
        page.go_back()
        selected("node", "hector", "Hector")
        expect(get("#atlasLiveRegion")).to_contain_text("Hector")
        jump("#iliad-genealogy?preset=house-of-troy-panel&node=priam")
        selected("node", "priam", "Priam")
        # Only the last of three overlapping resolutions may commit.
        delay_sheet("piranesi-timeline")
        page.evaluate("""() => {
            window.first = _MR.openReading('#piranesi-timeline?event=pir-battersea-trap');
            window.second = _MR.openReading('#iliad-genealogy?node=hector');
            return _MR.openReading('#piranesi-timeline?event=pir-part4-fragments');
        }""")
        release_sheet()
        assert page.evaluate("Promise.all([first, second])") == [False, False]
        selected("event", "pir-part4-fragments", "Scraps")
        jump("#piranesi-timeline?preset=london-notebooks&event=pir-battersea-trap")
        selected("event", "pir-battersea-trap", "Battersea")
        expect(get("#visits")).to_contain_text("15 November 2012")
        if width <= 720:
            page.wait_for_function("""() => {
                const note = document.querySelector("#callout").getBoundingClientRect();
                const barEl = document.querySelector("#dynamicBar");
                const limitBottom = barEl && !barEl.hidden ? barEl.getBoundingClientRect().top : window.innerHeight;
                const event = _MR.selectedDiagHit.event;
                const top = document.querySelector("#viewport").getBoundingClientRect().top;
                return top + _MR.y + event.at[1] * _MR.scale < note.top && note.bottom <= limitBottom;
            }""")
        page.go_back()
        selected("event", "pir-part4-fragments", "Scraps")
        # The date and the full label belong to the selected event too.
        jump("#tyrant-philosophers-window-timeline?event=next")
        selected("event", "next", "Another child")
        assert page.evaluate("""() => {
            const note = document.querySelector("#callout").getBoundingClientRect();
            const view = document.querySelector("#viewport").getBoundingClientRect();
            const [x0, y0, x1, y1] = _MR.selectedDiagHit.event._hitBox;
            const x = view.left + _MR.x, y = view.top + _MR.y, s = _MR.scale;
            return x + x1*s <= note.left || x + x0*s >= note.right ||
                   y + y1*s <= note.top || y + y0*s >= note.bottom;
        }""")
        page.go_back()
        selected("event", "pir-part4-fragments", "Scraps")
        jump("#mrs-dalloway-score?item=septimus-evans")
        selected("item", "septimus-greek", "Greek")
        jump("#piranesi-concordance?item=cell:journal:part-4")
        selected("item", "part-4", "Part 4")
        assert page.evaluate("_MR.dynamicView.lens") == "journal"
        jump("#piranesi-concordance?item=part-4")
        selected("item", "part-4", "Part 4")
        jump("#piranesi-concordance?preset=part6-flood-surge&item=part-6")
        selected("item", "part-6", "Part 6")
        page.go_back()
        selected("item", "part-4", "Part 4")

        jump("#piranesi")
        expect(get("#visitOpening")).to_be_visible()
        if get("#drawerToggle").is_visible():
            get("#drawerToggle").click()
        get("#visitOpening").press("Enter")
        expect(get("#visitEvidence")).to_contain_text("Departure")
        get("#next").press("Enter")
        expect(get("#visitEvidence")).to_contain_text("79 scraps")
        get("#next").press("Enter")
        expect(get("#visitEvidence")).to_contain_text("Return")
        assert page.url.endswith("#piranesi?visit=pages%2Freturn")
        get("#visitEvidence a").filter(has_text="Seven parts").press("Enter")
        page.wait_for_function("_MR.selectedDiagHit?.item?.id === 'j2-excised'")
        get('#visits [data-diag-item="pir-part4-fragments"]').press("Enter")
        assert page.url.endswith("item=pir-part4-fragments")
        get('#visits [data-diag-item="part-4"]').press("Enter")
        assert page.url.endswith("step=4&item=part-4")
        page.go_back()
        page.wait_for_function("_MR.selectedDiagHit?.item?.id === 'pir-part4-fragments'")
        page.go_back()
        page.wait_for_function("_MR.selectedDiagHit?.item?.id === 'j2-excised'")
        get("#visits a.scene-link").press("Enter")
        expect(get("#currentStop")).to_contain_text("3 of 3")

        page.evaluate("_MR.library()")
        get("#searchAll").click()
        get("#query").fill("Second Northern Hall")
        result = get("#matches [data-hit]").filter(has_text="Torn Pages")
        expect(result).to_have_count(1)
        result.press("Enter")
        choices = get("#matches [data-stop]")
        expect(choices).to_have_count(2)
        delay_sheet("piranesi-timeline")
        choices.last.press("Enter")
        page.wait_for_function("!!window.resume")
        get("#query").fill("Hector")
        release_sheet()
        expect(get("#finder")).to_be_visible()
        person = get("#matches [data-hit]").filter(has_text="Hector").filter(has_text="Person").first
        person.press("Enter")
        selected("node", "hector", "Hector")
        assert page.url.endswith("#iliad-genealogy?node=hector")
        page.go_back()
        expect(person).to_be_focused()
        expect(get("#query")).to_have_value("Hector")
        get("#query").fill("Second Northern Hall")
        result.press("Enter")
        choices.last.press("Enter")
        expect(get("#finder")).not_to_be_visible()
        expect(get("#currentStop")).to_contain_text("3 of 3")
        expect(get("#visitEvidence")).to_contain_text("15 November 2012")
        assert page.evaluate("_MR.visibleRoutes(false)[0].stops") == [
            "Second Northern Hall", "Eighty-Eighth Western Hall", "Second Northern Hall"]
        # Focusing an entry in a folded drawer used to scroll the entire
        # stage, hiding the map above the viewport on phones.
        if width <= 720:
            page.wait_for_function("""() => {
                const stage = document.getElementById("stage");
                const dock = document.getElementById("dock").getBoundingClientRect();
                const [x, y] = _MR.trips.position(_MR.data, "Second Northern Hall");
                const sx = _MR.viewLeft + _MR.x + x * _MR.scale;
                const sy = _MR.viewTop + _MR.y + y * _MR.scale;
                return stage.scrollTop === 0 && dock.top > innerHeight * 0.4 &&
                    sx > 0 && sx < innerWidth && sy > _MR.viewTop && sy < dock.top;
            }""")
        copies = page.evaluate("""async () => {
            const texts = [];
            Object.defineProperty(navigator, "clipboard", {configurable: true,
                value: {writeText: async text => texts.push(text)}});
            document.getElementById("guide").click();
            for (const id of ["copyBibtex", "copyCsl"]) await document.getElementById(id).onclick();
            document.getElementById("infoDialog").close();
            delete navigator.clipboard;
            return texts;
        }""")
        assert len(copies) == 2
        assert all("#piranesi?visit=pages%2Freturn" in text and "Content digest" in text for text in copies)
        get("#visitEvidence a").filter(has_text="Battersea").press("Enter")
        selected("event", "pir-battersea-trap", "Battersea")
        page.go_back()
        expect(get("#currentStop")).to_contain_text("3 of 3")
        page.go_back()
        expect(get("#query")).to_have_value("Second Northern Hall")
        expect(result).to_be_focused()

        get("#query").fill("Who wrote the book?")
        study = get("#matches [data-hit]").filter(has_text="Who wrote the book?")
        study.press("Enter")
        if site:
            page.wait_for_url("**/studies.html#loops")
            gallery = page
        else:
            expect(get("#bibleDialog[open] iframe")).to_have_count(1)
            gallery, = page.main_frame.child_frames
        expect(gallery.locator("iframe")).to_have_count(1)
        essay, = gallery.main_frame.child_frames if site else gallery.child_frames
        expect(essay.locator("#next")).to_be_visible()
        essay.locator("#next").press("Escape")
        expect(gallery.locator("iframe")).to_have_count(0)
        if site:
            page.go_back()
        else:
            gallery.locator("#home").click()
        expect(study).to_be_focused()
        get("#finder .close").click()

        page.evaluate('_MR.openCompare("siege")')
        delay_sheet("red-rising-timeline")
        get('[data-cmp-open="4"]').click()
        page.wait_for_function("!!window.resume")
        get("#compareDialog .close").click()
        release_sheet()
        expect(get("#library")).to_be_visible()
        assert not urlsplit(page.url).fragment

        # The second card reopens the same address. Back must still restore
        # the second card, including keyboard focus, instead of the first.
        page.evaluate('_MR.openCompare("siege")')
        get('[data-cmp-open="4"]').click()
        page.wait_for_function("_MR.selectedDiagHit?.event?.id === 'mercury-iron-rain'")
        mercury = page.url
        get("#navBackPill").press("Enter")
        expect(get('[data-cmp-open="4"]')).to_be_focused()
        get('[data-cmp-open="5"]').click()
        expect(get("#compareDialog")).not_to_be_visible()
        assert page.url == mercury
        page.go_back()
        expect(get('[data-cmp-open="5"]')).to_be_focused()
        get("#compareDialog .close").click()

        # Timelines and genealogies show visit evidence in the event or
        # person callout. Their dynamic controls replace the geographic dock.
        jump("#argonautica-timeline?visit=told%2Fsandal")
        selected("event", "sandal", "One sandal")
        reading = get("#visits .tour-reading[open]")
        expect(reading).to_contain_text("Hera’s account of the flood")
        expect(reading).to_contain_text("Book I ¶2")
        expect(get("#dock")).to_be_hidden()
        reading.get_by_text("Passage and sources").click()
        expect(reading.locator(".claim-links")).to_be_visible()
        reading.get_by_role("link", name="Next · The muster").press("Enter")
        selected("event", "register", "The muster")
        expect(reading).to_contain_text("Burials before departure")
        page.go_back()
        selected("event", "sandal", "One sandal")
        expect(reading).to_contain_text("Hera’s account of the flood")
        jump("#a-song-for-arbonne-kin?node=guibor")
        selected("node", "guibor", "Guibor")
        expect(reading).to_have_count(0)
        get("#visits .tour-reading > summary").filter(has_text="Guibor’s alliance").first.click()
        expect(reading).to_contain_text("A political match")
        reading.get_by_role("link", name="Next · Signe").click()
        selected("node", "signe", "Signe")
        expect(reading).to_contain_text("A model at home")
        expect(get("#dock")).to_be_hidden()

        jump("#name-of-the-rose")
        page.wait_for_function("_MR.data?.id === 'name-of-the-rose'")
        if get("#drawerToggle").is_visible():
            get("#drawerToggle").click()
        get('[data-book-pick="1"]').click()
        get('[data-map-id="name-of-the-rose-timeline"]').first.click()
        assert "Cipher" in page.evaluate("_MR.selectedBooks[0].title")
        if width <= 720:
            # Zoom moves to the top while the explorer is open.
            if get("#drawerToggle").is_visible():
                get("#drawerToggle").click()
            get("#reset").click()
            page.wait_for_function("""() => {
                const sheetTop = _MR.y + _MR.frame[1] * _MR.scale;
                const controls = document.querySelector(".zoom").getBoundingClientRect();
                return sheetTop + document.querySelector("#viewport").getBoundingClientRect().top >= controls.bottom;
            }""")
        get('#mapTabs [data-map-id="name-of-the-rose"]').click()
        assert "Severinus" in page.evaluate("_MR.selectedBooks[0].title")
        assert not errors, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("builds", nargs="+", type=Path, help="site directories or standalone HTML files")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        for source in args.builds:
            for width in (1360, 390):
                check(browser, source.resolve(), width)
        browser.close()
    print("Reading returns passed.")
