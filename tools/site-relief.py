"""Encode the hosted HD zoom layer from a verified full-size relief."""

from io import BytesIO
import sys

from PIL import Image


def main():
    source = sys.stdin.buffer.read()
    with Image.open(BytesIO(source), formats=["WEBP"]) as terrain:
        packed = BytesIO()
        terrain.save(packed, "WEBP", quality=78, method=4)
    sys.stdout.buffer.write(min(source, packed.getvalue(), key=len))


if __name__ == "__main__":
    main()
