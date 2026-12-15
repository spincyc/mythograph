"""Join STEPBible's CC BY 4.0 proper name index to the 1899 Douay-Rheims.

This script is an optional source preparation tool. Builds use the reviewed
snapshot. See docs/bible.md for provenance, licensing and limitations.
"""
from collections import Counter, defaultdict
import hashlib
import json
import re
import sys
from pathlib import Path

base = Path(__file__).resolve().parents[1] / "data/bible"
canon = json.loads((base / "canon.json").read_text())
books = {b["web"].lower(): b["code"] for b in canon}
spellings = json.loads((base / "spellings.json").read_text())
chapters = {b: {} for b in books.values()}
for line in (base / "dra.txt").read_text().splitlines():
    code, cv, text = line.split(" ", 2)
    chapters[code][cv] = text
verse = {code + " " + cv: value for code, book in chapters.items() for cv, value in book.items()}
order = {key: i for i, key in enumerate(verse)}
terms = {key: set(re.findall(r"\b[A-Z][\w-]*\b", text)) for key, text in verse.items()}
source = Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(source).hexdigest() == "d595b9163d32a400bb0ef96b27a6de58335a63da840b82531fe9f5e1d16a318c"
rows = re.split(r"^\$========== ", source.decode(), flags=re.M)[1:]


def target(b, c, v):
    """Conservative conversions. A spelling in the target verse is also required."""
    code = books.get(b.lower())
    if not code:
        return
    if code == "PSA":
        if c == 10:
            c, v = 9, v + 21
        elif 11 <= c <= 113 or 117 <= c <= 146:
            c -= 1
        elif c == 114:
            c = 113
        elif c == 115:
            c, v = 113, v + 8
        elif c == 116 and v <= 9:
            c = 114
        elif c == 116:
            c, v = 115, v - 9
        elif c == 147 and v <= 11:
            c = 146
        elif c == 147:
            v -= 11
    if code == "1KI" and c == 22 and v >= 44:
        v += 1
    if code == "DAN" and c == 3 and v >= 24:
        v += 67
    if code == "DAN" and c == 4:
        if v <= 3:
            c, v = 3, v + 97
        else:
            v -= 3
    return f"{code} {c}:{v}"


def find_at(form, key):
    for word in [form, *spellings.get(form, [])]:
        if word in terms[key] or (" " in word and re.search(r"\b" + re.escape(word) + r"\b", verse[key])):
            return word


def forms_at(lines, key):
    # Group names / references to a tribe do not identify an individual.
    for line in lines:
        if not line.startswith(("– Named\t", "– Spelled\t", "– Greek\t", "– Aramaic\t")):
            continue
        fields = line.split("\t")
        form = fields[1].split("@")[0].split("|")[0].replace("_", " ")
        if form in {"God", "Lord", "Holy One", "Most High", "King", "River", "Father", "Son", "Spirit"}:
            continue
        for b, c, v in re.findall(r"([1-3A-Z][a-zA-Z]{2})\.(\d+)\.(\d+)", fields[4]):
            cv = target(b, int(c), int(v))
            if cv not in verse:
                continue
            if key.startswith("Jesus@Isa.") and cv.startswith("ISA "):
                continue
            if key.startswith("Israel@Gen.25") and form == "Israel" and not cv.startswith("GEN "):
                continue
            if key.startswith("Judah@Gen.29") and form == "Judah" and cv[:3] not in ("GEN", "MAT", "LUK", "1CH"):
                continue
            actual = find_at(form, cv)
            if actual:
                yield cv, actual, form


def tidy(name):
    return name.split("@")[0].replace("_", " ")


entries = {}
people = {}
for block in rows:
    category, first, *lines = block.splitlines()
    kind = category.strip()
    if kind not in {"PERSON(s)", "PLACE", "PLACE+PERSON"}:
        continue
    fields = first.split("\t")
    key = fields[0].split("=")[0]
    if "@" not in key or key.startswith("Unnamed") or (kind == "PERSON(s)" and "_of_" in key):
        continue
    forms = Counter()
    names = set()
    refs = set()
    for cv, name, form in forms_at(lines, key):
        forms[name] += 1
        names.add(form)
        refs.add(order[cv])
    base_name = tidy(key)
    main = forms.most_common(1)[0][0] if forms else spellings.get(base_name, [base_name])[0]
    names.update([base_name, *forms])
    if base_name == "Jesus" and key.startswith("Jesus@Isa."):
        main = "Jesus"
    if key.startswith("Israel@Gen.25"):
        main = "Jacob"
        names.add("Israel")
    entry = {"key": key, "name": main, "aliases": sorted(names - {main}), "refs": sorted(refs)}
    if kind.startswith("PLACE"):
        match = re.search(r"@(-?\d+\.?\d*),(-?\d+\.?\d*),", fields[4])
        entry["place"] = True
        if match:
            lat, lon = map(float, match.groups())
            if 8 < lat < 51 and -12 < lon < 82:
                entry["at"] = [round(lon, 4), round(lat, 4)]
        if kind == "PLACE+PERSON":
            entry["mixed"] = True
    else:
        people[key] = fields
    assert key not in entries
    entries[key] = entry

# Add text-specific people, places and verified spellings outside STEP's scope.
extra = json.loads((base / "register.json").read_text())
for record in extra["entries"]:
    key = record["key"]
    if record.get("extend"):
        entry = entries[key]
        for field in ("name", "aliases"):
            if field in record:
                entry[field] = record[field]
        if record.get("unpin"):
            entry.pop("at", None)
    else:
        assert key not in entries
        entry = {k: v for k, v in record.items() if k not in ("from", "also")}
        entry.update(aliases=record.get("aliases", []), refs=[], local=True)
        entries[key] = entry
    refs = set(entry["refs"])
    for b, words in record.get("from", {}).items():
        for cv in chapters[b]:
            address = b + " " + cv
            if any(find_at(word, address) for word in words):
                refs.add(order[address])
    for address in record.get("also", []):
        refs.add(order[address])
    entry["refs"] = sorted(refs)

# Corrections apply to the final join, including spelling and chapter changes.
for key, remove in extra["suppress"].items():
    entry = entries[key]
    entry["refs"] = sorted(set(entry["refs"]) - {order[cv] for cv in remove})


# Import index hypotheses as such. Keep anonymous intermediaries out of the
# graph. Do not invent an immediate parent by jumping over a missing record.
edges = {}
def add(a, b, kind, evidence=None, uncertain=False):
    if a not in entries or b not in entries or a == b:
        return
    if kind in ("partners", "siblings", "cousins", "kin") and a > b:
        a, b = b, a
    item = [a, b, kind]
    if evidence is not None:
        item.append(order[evidence])
    elif uncertain:
        item.append("?")
    edges[a, b, kind] = item


for child, row in people.items():
    for i, kind in [(2, "parent"), (3, "siblings"), (4, "partners")]:
        for field in re.split(r"\s*[+,]\s*", row[i].strip()):
            other = field.split("(")[0].strip()
            if other not in people:
                continue
            # Do not project harmonizations of the Gospel accounts onto the family.
            if any(x.startswith(("Jesus@Isa.", "Mary@Mat.1.", "Joseph@Mat.1.")) for x in (child, other)):
                continue
            if child.startswith("David@Rut.") and other.startswith("Nahash@"):
                continue
            if "(d" in field or "(f" in field:
                continue
            add(other, child, "ancestor" if "(a)" in field else kind, uncertain="?" in field)
for a, b, kind in extra["suppressKin"]:
    if kind in ("partners", "siblings", "cousins", "kin") and a > b:
        a, b = b, a
    assert (a, b, kind) in edges, (a, b, kind)
    del edges[a, b, kind]
for a, b, kind, evidence in extra["kin"]:
    assert a in entries and b in entries, (a, b)
    add(a, b, kind, evidence)

# Only publish entries with verse matches or a relation to a matched person.
keep = {k for k, e in entries.items() if e["refs"]}
related = {x for a, b, *_ in edges.values() if a in keep or b in keep for x in (a, b)}
keys = [key for key in entries if key in keep or key in related or entries[key].get("place")]
ids = {key: i for i, key in enumerate(keys)}
links = [[ids[a], ids[b], *detail] for a, b, *detail in edges.values() if a in ids and b in ids]
out = {"entities": [entries[k] for k in keys], "kin": links}
(base / "index.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
print(len(keys), "index records,", len(links), "kin links,", sum(len(entries[k]["refs"]) for k in keys), "mentions")
print(len(keep), "entries matched,", sum("at" in entries[k] for k in keys), "mapped")
