"""Rebuild the edition-specific word counts in research/volume-review/concordances.json.

Use the Project Gutenberg UTF-8 plain texts listed below, named NUMBER.txt.
The source URL and byte digest in each result identify the exact comparison.
"""
import argparse
from hashlib import sha256
from pathlib import Path
import json
import re

# id, text, numbered units, heading, count, optional end boundary, search terms
volumes = [
    ("the-iliad", 2199, "Book", r"^BOOK [IVX]+\.", 24, "", "honour armour body ransom"),
    ("the-odyssey", 1727, "Book", r"^BOOK [IVX]+$", 24, "^FOOTNOTES:", "stranger home bow bed"),
    ("the-aeneid", 228, "Book", r"^ BOOK [IVX]+$", 12, "", "fate shore city arms"),
    ("the-divine-comedy", 1004, "Canto", r"^(?:Inferno|Purgatorio|Paradiso): Canto [IVXL]+$", 100,
     "^APPENDIX", "light eyes stars love"),
    ("journey-to-the-west", 23962, "Chapter", r"^ *第[〇一二三四五六七八九十]+回", 100, "", "悟空 行者 八戒 袈裟"),
    ("moby-dick", 2701, "Chapter", r"^CHAPTER [0-9]+\.", 135, "^Epilogue", "white black line oil"),
    ("the-count-of-monte-cristo", 1184, "Chapter", r"^ +Chapter [0-9]+\.", 117, r"^\[1\] ", "letter money prison poison"),
    ("dracula", 345, "Chapter", r"^CHAPTER [IVX]+$", 27, "^ +THE END", "blood sleep window door"),
    ("ulysses", 4300, "Episode", r"^\[ *[0-9]+ *\]$", 18, "^Trieste-Zurich-Paris", "sea water bread money"),
    ("mrs-dalloway", 71865, "Twentieth", None, 20, "^THE END", "time flowers death life"),
]


def analyse(folder, work, number, label, pattern, count, end, terms):
    raw = (folder / f"{number}.txt").read_bytes()
    body = raw.decode("utf-8-sig").replace("\r", "").split("*** START")[1].split("*** END")[0]
    if end:
        body = body[:list(re.finditer(end, body, re.M))[-1].start()]
    if pattern:
        cuts = [m.start() for m in re.finditer(pattern, body, re.M)]
        # Discard identical headings in contents pages.
        assert len(cuts) in [count, count * 2], (work, len(cuts))
        cuts = cuts[-count:] + [len(body)]
        parts = [body[a:b] for a, b in zip(cuts, cuts[1:])]
    else:
        prose = body[body.index("Mrs. Dalloway said she"):]
        words = re.findall(r"[\w’'-]+", prose)
        parts = [" ".join(words[len(words)*i//count:len(words)*(i+1)//count]) for i in range(count)]
    assert min(map(len, parts)) > 150, work
    totals = {}
    for word in terms.split():
        if number == 23962:
            hits = [re.sub(r"\s+", "", unit).count(word) for unit in parts]
        else:
            hits = [len(re.findall(r"(?<![^\W_])" + word + r"(?![^\W_])", unit, re.I)) for unit in parts]
        assert sum(hits) > 0, (work, word)
        totals[word] = hits
    return {
        "url": f"https://www.gutenberg.org/cache/epub/{number}/pg{number}.txt",
        "sha256": sha256(raw).hexdigest(),
        "unit": label,
        "counts": totals,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    data = {w: analyse(args.folder, w, *details) for w, *details in volumes}
    print(json.dumps(data, indent=2, ensure_ascii=False))
