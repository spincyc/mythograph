"""Verify packaged world plates and optional archived SVG sheets against fresh renders."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from subprocess import Popen, PIPE, check_output, run
import tarfile
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET


MAX_WHITE_BAND = 0.35
MIN_INK_QUADRANT_NONWHITE = 0.012
MIN_INK_QUADRANT_DARK = 0.006


def plan(description, *, allow_with_sheets=False):
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("ids", nargs="*", help="map IDs (default: all)")
    parser.add_argument("--spec", metavar="FILE")
    parser.add_argument("--engine", metavar="DIR")
    parser.add_argument("--out", type=Path, default=Path("maps"), metavar="DIR")
    parser.add_argument("--all-levels", action="store_true", help="enable all elevation levels")
    if allow_with_sheets:
        parser.add_argument(
            "--with-sheets",
            action="store_true",
            help="also export and archive all regional and journey SVGs into sheets.tar.zst",
        )
    args = parser.parse_intermixed_args()
    options = []
    if args.spec is not None:
        options.extend(["--spec", args.spec])
    if args.engine is not None:
        options.extend(["--engine", args.engine])
    if args.all_levels:
        options.append("--all-levels")
    plan_flags = [*options]
    if allow_with_sheets and not args.with_sheets:
        plan_flags.append("--world-only")
    worlds = json.loads(check_output(["node", "tools/export.js", "--plan", *args.ids, *plan_flags]))
    if not worlds:
        parser.error("No maps selected")
    for world in worlds:
        for name in [world["id"], *(s["folder"] for s in world["styles"])]:
            if not name or name == ".." or Path(name).name != name:
                parser.error(f"Unsafe map or style directory {name!r}")
    if allow_with_sheets:
        return args.out, options, worlds, args.with_sheets
    return args.out, options, worlds


def dimensions(svg, size):
    # Read only the root tag. Embedded fonts and terrain can span megabytes.
    _, root = next(ET.iterparse(svg, events=("start",)))
    width, height = (int(root.attrib[key]) for key in ("width", "height"))
    if root.tag != "{http://www.w3.org/2000/svg}svg" or min(width, height) < 1 or max(width, height) != size:
        raise ValueError(f"Invalid world SVG or dimensions ({width} × {height}, expected long edge {size})")
    return width, height


def verify_pixels(path, is_ink):
    """Detect dropped compositor tiles or truncated renders in packaged world plates."""
    import numpy as np
    from PIL import Image

    with Image.open(path) as image:
        arr = np.asarray(image.convert("RGB"))
    h, w, _ = arr.shape
    if is_ink:
        nonwhite = (arr[:, :, 0] < 250) | (arr[:, :, 1] < 250) | (arr[:, :, 2] < 250)
        dark = (arr[:, :, 0] < 180) | (arr[:, :, 1] < 180) | (arr[:, :, 2] < 180)
        mh, mw = h // 2, w // 2
        quadrants = {
            "top-left": (slice(0, mh), slice(0, mw)),
            "top-right": (slice(0, mh), slice(mw, w)),
            "bottom-left": (slice(mh, h), slice(0, mw)),
            "bottom-right": (slice(mh, h), slice(mw, w)),
        }
        nw_stats = {k: float(nonwhite[ys, xs].mean()) for k, (ys, xs) in quadrants.items()}
        dk_stats = {k: float(dark[ys, xs].mean()) for k, (ys, xs) in quadrants.items()}
        bad = [
            k for k in quadrants
            if nw_stats[k] < MIN_INK_QUADRANT_NONWHITE or dk_stats[k] < MIN_INK_QUADRANT_DARK
        ]
        if bad:
            summary = ", ".join(f"{k}=({nw_stats[k]:.2%} non-white, {dk_stats[k]:.2%} dark)" for k in quadrants)
            raise ValueError(
                f"{path}: suspected tile-truncation corruption in ink plate "
                f"(sparse quadrants {', '.join(bad)}: {summary})"
            )
    else:
        white = (arr[:, :, 0] > 250) & (arr[:, :, 1] > 250) & (arr[:, :, 2] > 250)
        t1, t2, b25 = h // 3, (2 * h) // 3, (3 * h) // 4
        bands = {
            "top-third": float(white[:t1].mean()),
            "middle-third": float(white[t1:t2].mean()),
            "bottom-third": float(white[t2:].mean()),
            "bottom-quarter": float(white[b25:].mean()),
        }
        bad = [k for k, frac in bands.items() if frac > MAX_WHITE_BAND]
        if bad:
            summary = ", ".join(f"{k}={frac:.1%}" for k, frac in bands.items())
            raise ValueError(
                f"{path}: suspected tile-truncation corruption "
                f"(pure-white fraction > {MAX_WHITE_BAND:.0%} in {', '.join(bad)}: {summary})"
            )


def verify(root, options, world):
    from PIL import Image

    key = world["id"]
    archive = root / "sheets.tar.zst"
    sizes = {}
    sheet_count = 0

    if archive.is_file():
        hashes = json.loads(check_output(["node", "tools/export.js", "--hash", key, *options]))
        sheet_count = len(hashes)
        if sheet_count != world["sheets"]:
            raise ValueError(f"{key}: expected {world['sheets']} sheets, generated {sheet_count}")
        with Popen(["zstd", "-dc", "--", archive], stdout=PIPE) as stream:
            with tarfile.open(fileobj=stream.stdout, mode="r|", bufsize=1024**2) as tar:
                for entry in tar:
                    if entry.isdir():
                        continue
                    if not entry.isfile():
                        raise ValueError(f"Unexpected archive member: {entry.name}")
                    data = tar.extractfile(entry).read()
                    if hashes.pop(entry.name, None) != hashlib.sha256(data).hexdigest():
                        raise ValueError(f"Unexpected or changed sheet: {entry.name}")
                    if entry.name.endswith("/world.svg") and entry.name.count("/") == 2:
                        sizes[entry.name] = dimensions(io.BytesIO(data), world["size"])
            stream.stdout.read()
            if stream.wait():
                raise ValueError(f"{key}: damaged archive")
        if hashes:
            raise ValueError(f"{key}: missing sheets {list(hashes)[:3]}")
    else:
        Path(".scratch").mkdir(exist_ok=True)
        with TemporaryDirectory(dir=".scratch", prefix="verify-svg.") as tmpdir:
            tmp = Path(tmpdir)
            run(["node", "tools/export.js", tmp, key, "--world-only", *options], check=True)
            for s in world["styles"]:
                rel = f"{key}/{s['folder']}/world.svg"
                svg = tmp / rel
                with svg.open("rb") as file:
                    sizes[rel] = dimensions(file, world["size"])

    styles = {s["folder"] + "." + s["format"]: s for s in world["styles"]}
    expected = set(styles)
    actual = {p.name for p in root.iterdir() if p.suffix in (".jpg", ".png")}
    if actual != expected:
        raise ValueError(f"{key}: missing or unexpected images {sorted(actual ^ expected)}")
    for name in sorted(expected):
        path = root / name
        size = sizes[f"{key}/{path.stem}/world.svg"]
        with Image.open(path) as image:
            if image.format != Image.registered_extensions()[path.suffix] or image.size != size:
                raise ValueError(f"{path}: unexpected {image.format} image of size {image.size}")
            image.verify()
        style = styles[name]
        verify_pixels(path, is_ink=bool(style.get("ink", style["id"] == "ink")))
    if sheet_count:
        print(key, sheet_count, "sheets verified", flush=True)
    else:
        print(key, len(expected), "plates verified", flush=True)


if __name__ == "__main__":
    output, flags, maps = plan(__doc__)
    for item in maps:
        verify(output / item["id"], flags, item)
