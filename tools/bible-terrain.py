"""Rebuild the Bible's physical backdrop from Natural Earth 1:10m, no political boundaries."""
from pathlib import Path
import hashlib
import json
import sys

import shapefile
from shapely.geometry import box, shape
from shapely.ops import unary_union

inputs = Path(sys.argv[1])
destination = Path(__file__).resolve().parents[1] / "data/bible/terrain.json"
bounds = (-12, 8, 82, 51)
frame = box(*bounds)
files = {
    "land": "e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc",
    "lakes": "0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a",
    "rivers_lake_centerlines": "ded71b01870855ccfe19b51f2ec14c9bb48fae23c0e9f3c11974d426433b5c38",
}


def features(part):
    archive = inputs / f"ne_10m_{part}.zip"
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == files[part]
    with shapefile.Reader(str(archive)) as reader:
        for item in reader.iterShapeRecords(bbox=bounds):
            if part.startswith("rivers") and item.record["scalerank"] > 6:
                continue
            geom = shape(item.shape.__geo_interface__)
            if not geom.is_valid:
                geom = geom.buffer(0)
            feature = geom.intersection(frame)
            if not feature.is_empty:
                yield feature


def paths(geom):
    if geom.is_empty:
        return
    if hasattr(geom, "geoms"):
        for part in geom.geoms:
            yield from paths(part)
        return
    if geom.geom_type == "Polygon":
        if geom.area < 0.00065:
            return
        geom = geom.exterior
    if geom.length < 0.025:
        return
    line = geom.simplify(0.009, preserve_topology=True)
    yield [[round(lon, 4), round(lat, 4)] for lon, lat in line.coords]


terrain = {"bounds": bounds}
for name in files:
    geometries = list(features(name))
    if name == "land":
        geometries = [unary_union(geometries)]
    terrain[name.split("_")[0]] = [line for geom in geometries for line in paths(geom)]
destination.write_text(json.dumps(terrain, separators=(",", ":")) + "\n")
