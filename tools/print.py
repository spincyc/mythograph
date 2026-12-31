"""PDF press for tools/print.js. Reads a complete self-contained page on stdin."""
import base64
import json
import os
from pathlib import Path
import struct
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image, PngImagePlugin

from world import ChromiumCDP


# Size SVG text after transforms and the caption after line wrapping, in the
# same browser which sets the type. A CSS pixel on paper is three quarters
# of a point. Fail if a caption still overflows at the six point floor.
PREFLIGHT = """(async () => {
    await document.fonts.ready;
    if ([...document.fonts].some(face => face.status === 'error')) return 'Font failed to load';
    for (const box of document.querySelectorAll('header,aside,footer')) {
        let px = parseFloat(getComputedStyle(box).fontSize);
        while (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) {
            if (px <= 8) return box.tagName + ' overflows at 6 pt';
            px = Math.max(8, px - 0.25);
            box.style.fontSize = px + 'px';
        }
    }
    let enlarged = 0;
    for (const t of document.querySelectorAll('main text,main tspan')) {
        const matrix = t.getScreenCTM();
        if (!matrix) continue;
        const scale = Math.hypot(matrix.c, matrix.d);
        if (scale && parseFloat(getComputedStyle(t).fontSize) * scale < 8) {
            t.style.fontSize = (8.05 / scale) + 'px';
            enlarged++;
        }
    }
    return enlarged;
})()"""


def typeset(html, pdf):
    with ChromiumCDP() as browser:
        tab = browser.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        session = browser.call("Target.attachToTarget", {"targetId": tab, "flatten": True})["sessionId"]
        frame = browser.call("Page.getFrameTree", {}, session)["frameTree"]["frame"]
        browser.call("Emulation.setEmulatedMedia", {"media": "print"}, session)
        browser.call("Page.setDocumentContent", {"frameId": frame["id"], "html": html}, session)
        enlarged = browser._eval(session, PREFLIGHT)
        if isinstance(enlarged, str):
            raise ValueError(enlarged)
        if enlarged:
            print(f"Raised {enlarged} labels to the 6 pt minimum", file=sys.stderr)
        options = {"preferCSSPageSize": True, "printBackground": True, "displayHeaderFooter": False}
        result = browser.call("Page.printToPDF", options, session)
        pdf.write_bytes(base64.b64decode(result["data"]))


def density(png):
    # With -scale-to-x/y Poppler records two slightly different densities
    # from Chromium's rounded trim. Set square pixels without decoding the
    # large image again. PNG gives density in whole pixels per metre.
    ppm = round(300 / 0.0254)
    with png.open("r+b") as file:
        file.seek(8)  # signature
        while True:
            size, kind = struct.unpack(">I4s", file.read(8))
            if kind == b"pHYs" and size == 9:
                file.seek(-8, 1)
                PngImagePlugin.putchunk(file, kind, struct.pack(">IIB", ppm, ppm, 1))
                return
            if kind == b"IDAT":
                raise ValueError("Expected pdftoppm to write PNG density")
            file.seek(size + 4, 1)


def press(page, dest):
    with TemporaryDirectory(dir=dest.parent) as temp:
        stem = Path(temp).resolve() / "proof"
        pdf, png = stem.with_suffix(".pdf"), stem.with_suffix(".png")
        typeset(page["html"], pdf)
        # Chromium rounds paper sizes to device pixels. Restore the requested
        # rounded dimensions when sampling the trim at 300 dots per inch.
        x, y = page["pixels"]
        subprocess.run(["pdftoppm", "-singlefile", "-png", "-r", "300",
                        "-scale-to-x", str(x), "-scale-to-y", str(y), pdf, stem], check=True)
        density(png)
        with Image.open(png) as image:
            if image.size != (x, y):
                raise ValueError(f"Expected {x} × {y} pixels, got {image.size}")
        os.replace(pdf, dest.with_suffix(".pdf"))
        os.replace(png, dest.with_suffix(".png"))


if __name__ == "__main__":
    press(json.load(sys.stdin), Path(sys.argv[1]))
