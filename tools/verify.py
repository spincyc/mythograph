"""Compare every archived sheet with a fresh render without extracting to disk."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from subprocess import Popen, PIPE, check_output
import tarfile
import xml.etree.ElementTree as ET


def plan(description):
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("ids", nargs="*", help="map IDs (default: all)")
    parser.add_argument("--spec", metavar="FILE")
    parser.add_argument("--engine", metavar="DIR")
    parser.add_argument("--out", type=Path, default=Path("maps"), metavar="DIR")
    args = parser.parse_intermixed_args()
    options = []
    if args.spec is not None:
        options.extend(["--spec", args.spec])
    if args.engine is not None:
        options.extend(["--engine", args.engine])
    worlds = json.loads(check_output(["node", "tools/export.js", "--plan", *args.ids, *options]))
    if not worlds:
        parser.error("No maps selected")
    for world in worlds:
        for name in [world["id"], *(s["folder"] for s in world["styles"])]:
            if not name or name == ".." or Path(name).name != name:
                parser.error(f"Unsafe map or style directory {name!r}")
    return args.out, options, worlds


def dimensions(svg, size):
    # Read only the root tag. Embedded fonts and terrain can span megabytes.
    _, root = next(ET.iterparse(svg, events=("start",)))
    width, height = (int(root.attrib[key]) for key in ("width", "height"))
    if root.tag != "{http://www.w3.org/2000/svg}svg" or min(width, height) < 1 or max(width, height) != size:
        raise ValueError(f"Invalid world SVG or dimensions ({width} × {height}, expected long edge {size})")
    return width, height


def verify(root, options, world):
    from PIL import Image

    key = world["id"]
    hashes = json.loads(check_output(["node", "tools/export.js", "--hash", key, *options]))
    count = len(hashes)
    if count != world["sheets"]:
        raise ValueError(f"{key}: expected {world['sheets']} sheets, generated {count}")
    sizes = {}
    with Popen(["zstd", "-dc", "--", root / "sheets.tar.zst"], stdout=PIPE) as stream:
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

    expected = {s["folder"] + "." + s["format"] for s in world["styles"]}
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
    print(key, count, "sheets verified", flush=True)


if __name__ == "__main__":
    output, flags, maps = plan(__doc__)
    for item in maps:
        verify(output / item["id"], flags, item)
