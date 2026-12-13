"""Compare every archived sheet with a fresh render without extracting to disk."""
import hashlib
import json
from pathlib import Path
from subprocess import Popen, PIPE, check_output
import sys
import tarfile

from PIL import Image


def check(world):
    root = Path("maps", world)
    hashes = json.loads(check_output(["node", "tools/export.js", "--hash", world]))
    count = len(hashes)
    rasters = [p for p in root.iterdir() if p.suffix in (".jpg", ".png")]
    assert len(rasters) == 3
    for path in rasters:
        with Image.open(path) as image:
            assert image.size == (8400, 5760)
            image.verify()
    mismatches = []
    with Popen(["zstd", "-dc", root / "sheets.tar.zst"], stdout=PIPE) as stream:
        with tarfile.open(fileobj=stream.stdout, mode="r|", bufsize=1024**2) as tar:
            for entry in tar:
                if entry.isdir():
                    continue
                assert entry.isfile()
                digest = hashlib.sha256(tar.extractfile(entry).read()).hexdigest()
                if hashes.pop(entry.name, None) != digest:
                    mismatches.append(entry.name)
        stream.stdout.read()
        assert stream.wait() == 0
    assert not hashes and not mismatches, (world, list(hashes)[:3], len(mismatches), mismatches[:3])
    print(world, count, "sheets verified", flush=True)


if __name__ == "__main__":
    for key in sys.argv[1:] or [w["id"] for w in json.loads(Path("data/collection.json").read_text())]:
        check(key)
