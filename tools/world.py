"""Package self-contained SVG sheets and rasterize each world with Chromium."""
from contextlib import ExitStack
from pathlib import Path
import shutil
from subprocess import check_output, run
from tempfile import TemporaryDirectory

from verify import dimensions, plan


def build(browser, temp, dest, options, world):
    key = world["id"]
    dest.mkdir(parents=True)
    run(["node", "tools/export.js", temp, key, *options], check=True)
    source = temp / key
    if sum(1 for _ in source.rglob("*.svg")) != world["sheets"]:
        raise ValueError(f"{key}: unexpected number of SVG sheets")
    for style in world["styles"]:
        name, fmt = style["folder"], style["format"]
        svg = source / name / "world.svg"
        with svg.open("rb") as file:
            width, height = dimensions(file, world["size"])
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(svg.resolve().as_uri())
        page.evaluate("document.fonts.ready")
        page.screenshot(path=dest / f"{name}.{fmt}", quality=95 if fmt == "jpg" else None, timeout=120000)
        page.close()
        print("Rendered", key, name, flush=True)

    # Use a continuous compression window across repeated map layers.
    archive = dest / "sheets.tar.zst"
    run([
        "tar", "--format=gnu", "--sort=name", "--mtime=@0", "--mode=u=rwX,go=rX",
        "--owner=0", "--group=0", "--numeric-owner", "-I", "zstd -10 -T1 --long=26 -q",
        "-cf", archive, "-C", temp, "--", key,
    ], check=True)
    run(["zstd", "-tq", archive], check=True)
    shutil.rmtree(source)


def retired_images(dest, files):
    # Keep unrelated files. Retire only images backed by the previous archive.
    archive = dest / "sheets.tar.zst"
    if archive.is_symlink() or (any(dest.iterdir()) and not archive.is_file()):
        raise ValueError(f"Cannot identify previous output in {dest}")
    retired = {p.name for p in dest.iterdir() if p.suffix in (".jpg", ".png")} - files
    if retired:
        listing = check_output(["tar", "--zstd", "--force-local", "-tf", archive], text=True)
        previous = set(listing.splitlines())
        for name in retired:
            if f"{dest.name}/{Path(name).stem}/world.svg" not in previous:
                raise ValueError(f"Unrecognized image in {dest}: {name}")
    return retired


def publish(staged, output, backup):
    # If a later installation fails, restore all earlier ones in reverse order.
    with ExitStack() as undo:
        for new in sorted(staged.iterdir()):
            dest = output / new.name
            if output.is_symlink() or dest.is_symlink():
                raise ValueError(f"Refusing to overwrite symlink {dest}")
            if not dest.exists():
                dest.parent.mkdir(parents=True, exist_ok=True)
                new.rename(dest)
                undo.callback(dest.rename, new)
                continue
            files = {p.name for p in new.iterdir()}
            saved = backup / new.name
            saved.mkdir(parents=True)
            for name in sorted(retired_images(dest, files) | files):
                target = dest / name
                if target.is_symlink() or (target.exists() and not target.is_file()):
                    raise ValueError(f"Refusing to overwrite {target}")
                if target.exists():
                    target.rename(saved / name)
                    undo.callback((saved / name).rename, target)
                if name in files:
                    (new / name).rename(target)
                    undo.callback(target.rename, new / name)
        undo.pop_all()


if __name__ == "__main__":
    out, flags, maps = plan(__doc__)
    from playwright.sync_api import sync_playwright

    Path(".scratch").mkdir(exist_ok=True)
    with TemporaryDirectory(dir=".scratch", prefix="plates.") as folder:
        root = Path(folder)
        with sync_playwright() as p:
            chromium = p.chromium.launch(executable_path=shutil.which("chromium"))
            for item in maps:
                build(chromium, root / "svg", root / "maps" / item["id"], flags, item)
            chromium.close()
        publish(root / "maps", out, root / "backup")
