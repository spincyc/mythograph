#!/usr/bin/env python3
"""Bootstrap .scratch/relief-cache/ from a Mythograph GitHub Release archive."""
import argparse
import hashlib
from pathlib import Path
import re
import shutil
from subprocess import PIPE, Popen
import sys
import tarfile
from tempfile import TemporaryDirectory
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

DEFAULT_REPO = "spincyc/mythograph"
ARCHIVE_NAME = "relief-cache.tar.zst"
ALLOWED_MEMBER = re.compile(
    r"^(?:[0-9a-f]{64}(?:-web\.webp|-print\.webp|\.jpg)(?:\.sha256)?)$"
)
HEX64 = re.compile(r"^[0-9a-f]{64}$")


def sha256_file(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def build_url(repo, tag, explicit_url):
    if explicit_url:
        return explicit_url
    if tag:
        return f"https://github.com/{repo}/releases/download/{tag}/{ARCHIVE_NAME}"
    return f"https://github.com/{repo}/releases/latest/download/{ARCHIVE_NAME}"


def validate_url(url):
    parsed = urlparse(url)
    if parsed.scheme not in ("https", "http", "file"):
        raise ValueError(f"Unsupported URL scheme in {url!r}; expected https, http, or file")
    return parsed


def download_to(url, dest):
    validate_url(url)
    req = Request(url, headers={"User-Agent": "mythograph-fetch-relief"})
    h = hashlib.sha256()
    total = 0
    with urlopen(req, timeout=120) as resp, dest.open("wb") as out:
        while True:
            chunk = resp.read(1 << 20)
            if not chunk:
                break
            out.write(chunk)
            h.update(chunk)
            total += len(chunk)
    return h.hexdigest(), total


def fetch_optional_sha256(url):
    sha_url = url + ".sha256"
    try:
        req = Request(sha_url, headers={"User-Agent": "mythograph-fetch-relief"})
        with urlopen(req, timeout=30) as resp:
            text = resp.read(4096).decode("utf-8").strip()
        token = text.split()[0].lower() if text else ""
        if HEX64.match(token):
            return token
    except (HTTPError, URLError, OSError, UnicodeDecodeError):
        return None
    return None


def normalize_member(name):
    cleaned = name.lstrip("./")
    if cleaned.startswith("relief-cache/"):
        cleaned = cleaned[len("relief-cache/"):]
    if "/" in cleaned or "\\" in cleaned or not ALLOWED_MEMBER.match(cleaned):
        return None
    return cleaned


def extract_zst_tar(archive_path, staging_dir):
    extracted = []
    zstd_bin = shutil.which("zstd")
    if zstd_bin:
        with Popen([zstd_bin, "-dc", "--", str(archive_path)], stdout=PIPE) as proc:
            with tarfile.open(fileobj=proc.stdout, mode="r|", bufsize=1 << 20) as tar:
                for entry in tar:
                    if entry.isdir():
                        continue
                    if not entry.isfile():
                        raise ValueError(f"Refusing non-regular archive member: {entry.name}")
                    flat = normalize_member(entry.name)
                    if flat is None:
                        raise ValueError(f"Unexpected archive member: {entry.name}")
                    src = tar.extractfile(entry)
                    if src is None:
                        raise ValueError(f"Unreadable archive member: {entry.name}")
                    target = staging_dir / flat
                    with target.open("wb") as out:
                        shutil.copyfileobj(src, out, length=1 << 20)
                    extracted.append(flat)
            proc.stdout.read()
            if proc.wait() != 0:
                raise RuntimeError("zstd decompression failed")
        return extracted

    try:
        from compression import zstd as py_zstd  # Python 3.14+ stdlib
    except ImportError as exc:
        raise RuntimeError("zstd CLI not found on PATH (install zstd or use Python 3.14+)") from exc

    with py_zstd.open(archive_path, "rb") as stream:
        with tarfile.open(fileobj=stream, mode="r|", bufsize=1 << 20) as tar:
            for entry in tar:
                if entry.isdir():
                    continue
                if not entry.isfile():
                    raise ValueError(f"Refusing non-regular archive member: {entry.name}")
                flat = normalize_member(entry.name)
                if flat is None:
                    raise ValueError(f"Unexpected archive member: {entry.name}")
                src = tar.extractfile(entry)
                if src is None:
                    raise ValueError(f"Unreadable archive member: {entry.name}")
                target = staging_dir / flat
                with target.open("wb") as out:
                    shutil.copyfileobj(src, out, length=1 << 20)
                extracted.append(flat)
    return extracted


def verify_staging(staging_dir):
    rasters = sorted(p for p in staging_dir.iterdir() if p.suffix in (".webp", ".jpg"))
    if not rasters:
        raise ValueError("Archive contained no relief raster files")
    for raster in rasters:
        sidecar = staging_dir / (raster.name + ".sha256")
        if not sidecar.is_file():
            raise ValueError(f"Missing SHA-256 sidecar for {raster.name}")
        expected = sidecar.read_text("utf-8").strip().split()[0].lower()
        if not HEX64.match(expected):
            raise ValueError(f"Invalid SHA-256 sidecar for {raster.name}")
        actual = sha256_file(raster)
        if actual != expected:
            raise ValueError(f"SHA-256 mismatch for {raster.name}: expected {expected}, got {actual}")
    return len(rasters)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", default=DEFAULT_REPO, help=f"GitHub owner/repo (default: {DEFAULT_REPO})")
    parser.add_argument("--tag", help="Release tag (default: latest release)")
    parser.add_argument("--url", help="Explicit URL to relief-cache.tar.zst (overrides --repo/--tag)")
    parser.add_argument("--sha256", help="Expected SHA-256 hex digest of relief-cache.tar.zst")
    parser.add_argument(
        "--dest",
        type=Path,
        default=Path(".scratch/relief-cache"),
        help="Destination cache directory (default: .scratch/relief-cache)",
    )
    parser.add_argument("--force", action="store_true", help="Overwrite existing cached entries")
    args = parser.parse_args(argv)

    if args.sha256 and not HEX64.match(args.sha256.lower()):
        parser.error("--sha256 must be a 64-character lowercase/uppercase hex digest")

    url = build_url(args.repo, args.tag, args.url)
    dest = args.dest
    dest.parent.mkdir(parents=True, exist_ok=True)

    with TemporaryDirectory(dir=dest.parent, prefix="fetch-relief.") as tmp:
        tmp_path = Path(tmp)
        archive_path = tmp_path / ARCHIVE_NAME
        staging_dir = tmp_path / "extracted"
        staging_dir.mkdir()

        print(f"Fetching {url} ...", flush=True)
        got_sha, size = download_to(url, archive_path)
        expected_sha = args.sha256.lower() if args.sha256 else fetch_optional_sha256(url)
        if expected_sha:
            if got_sha != expected_sha:
                raise ValueError(
                    f"Archive SHA-256 mismatch: expected {expected_sha}, got {got_sha}"
                )
            print(f"Verified archive SHA-256 ({got_sha[:12]}..., {size / (1024 * 1024):.1f} MiB)", flush=True)
        else:
            print(f"Downloaded {size / (1024 * 1024):.1f} MiB (sha256 {got_sha[:12]}...)", flush=True)

        extract_zst_tar(archive_path, staging_dir)
        verified_count = verify_staging(staging_dir)

        dest.mkdir(parents=True, exist_ok=True)
        installed = 0
        for item in sorted(staging_dir.iterdir()):
            target = dest / item.name
            if target.exists() and not args.force:
                continue
            shutil.move(str(item), str(target))
            installed += 1

        print(
            f"Verified {verified_count} relief rasters ({installed} files installed into {dest})",
            flush=True,
        )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"error: {exc}", file=sys.stderr)
        sys.exit(1)
