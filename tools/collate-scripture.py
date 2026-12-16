"""Compare an eBible engDRA_html.zip against every verse in the local edition."""
import argparse
from collections import defaultdict
from hashlib import sha256
from html import unescape
from pathlib import Path
import re
import json
from zipfile import ZipFile

base = Path(__file__).resolve().parents[1]
root = base / "data/bible"


def verses(raw):
    body = raw.decode("utf-8-sig").split("<ul class='tnav'>")[1]
    pieces = re.split(r'<span class="verse" id="V(\d+)">\d+&#160;</span>', body)
    for number, markup in zip(pieces[1::2], pieces[2::2]):
        text = " ".join(unescape(re.sub(r"<[^>]+>", "", markup)).split())
        yield number, text


def collate(archive):
    local = (root / "dra.txt").read_bytes()
    chapters = defaultdict(dict)
    for line in local.decode().splitlines():
        book, ref, text = line.split(" ", 2)
        chapter, verse = ref.split(":")
        chapters[book].setdefault(chapter, {})[verse] = text

    report = {
        "source": "https://ebible.org/Scriptures/engDRA_html.zip",
        "edition": "Douay-Rheims 1899",
        "archiveSha256": sha256(archive.read_bytes()).hexdigest(),
        "localSha256": sha256(local).hexdigest(),
        "books": {},
    }
    with ZipFile(archive) as z:
        for book in json.loads((root / "canon.json").read_text()):
            code = book["code"]
            result = {"chapters": 0, "verses": 0, "matches": 0, "differences": []}
            for c, contents in chapters[code].items():
                filename = book["web"] + c.zfill(3 if code == "PSA" else 2) + ".htm"
                rows = list(verses(z.read(filename)))
                external = dict(rows)
                assert len(rows) == len(external), filename
                result["chapters"] += 1
                for v in sorted(contents.keys() | external.keys(), key=int):
                    result["verses"] += 1
                    if contents.get(v) == external.get(v):
                        result["matches"] += 1
                    else:
                        result["differences"].append([c + ":" + v, contents.get(v), external.get(v)])
            report["books"][code] = result
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    print(json.dumps(collate(parser.parse_args().archive), indent=2, ensure_ascii=False))
