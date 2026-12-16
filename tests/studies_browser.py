"""Exercise both the standalone gallery and its integration in a single-file atlas."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

CONTROLS = {
    "names": "button:has-text('Four souls')",
    "loops": "button:has-text('Follow the paper')",
    "letters": "#hypothesis",
    "water": "button[data-path=rings]",
    "voices": "#filters button:nth-child(2)",
    "jade": "button:has-text('The bird')",
    "whale": "#compare",
    "psalms": "#next",
}


def check(browser, source, embedded, width, shots):
    page = browser.new_page(viewport={"width": width, "height": 844 if width < 800 else 900})
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.goto(source.resolve().as_uri())
    if embedded:
        # A plate opens its own study. The gallery keeps the others beside it.
        page.click('#kinds [data-kind="study"]')
        page.locator('#shelves a[href="#study/names"]').click()
        page.wait_for_selector("#bibleDialog iframe")
        gallery, = page.main_frame.child_frames
        gallery.wait_for_selector("iframe")
        opened, = gallery.child_frames
        opened.locator('a[href="../index.html"]').click()
        expect(gallery.locator("iframe")).to_have_count(0)
    else:
        gallery = page.main_frame
    expect(gallery.locator(".plate")).to_have_count(len(CONTROLS))
    if shots and not embedded:
        page.screenshot(path=shots / f"gallery-{width}.png", full_page=True)
    for key, selector in CONTROLS.items():
        print(source.name, width, key, flush=True)
        gallery.locator(f'[data-id="{key}"]').click()
        gallery.wait_for_selector("iframe")
        study, = gallery.child_frames
        back = study.locator('a[href="../index.html"]')
        expect(back).to_be_visible()
        study.evaluate("document.fonts.ready.then(() => true)")
        assert study.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (key, width)
        if shots and not embedded:
            page.screenshot(path=shots / f"{key}-{width}.png", animations="disabled")
        button = study.locator(selector)
        before = study.locator("body").inner_html()
        button.click()
        assert before != study.locator("body").inner_html(), key
        if shots and not embedded:
            page.screenshot(path=shots / f"{key}-detail-{width}.png", animations="disabled")
        back.click()
        expect(gallery.locator("iframe")).to_have_count(0)
        expect(gallery.locator("main")).to_be_visible()
        assert not errors, errors
    if embedded:
        gallery.locator("#home").click()
        expect(page.locator("#bibleDialog iframe")).to_have_count(0)
    else:
        page.goto(source.resolve().as_uri() + "#loops")
        expect(page.frame_locator("iframe").locator("#next")).to_be_visible()
        page.keyboard.press("Escape")
        expect(gallery.locator("iframe")).to_have_count(0)
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gallery", type=Path, required=True, help="The built studies.html")
    parser.add_argument("--standalone", type=Path, help="The full single-file atlas")
    parser.add_argument("--shots", type=Path)
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        from shutil import which

        chromium = pw.chromium.launch(executable_path=which("chromium"))
        for width in (1360, 390):
            check(chromium, args.gallery, False, width, args.shots)
            if args.standalone:
                check(chromium, args.standalone, True, width, args.shots)
        chromium.close()
    print("Visual studies passed.")
