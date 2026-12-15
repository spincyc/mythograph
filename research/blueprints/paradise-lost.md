# Paradise Lost · Two ways across Chaos

Travel from the lake to the garden before opening the causeway in Book X. Switch the timeline to reading order to separate the nine-day descent from the measured pause that opens the poem.

Read the [edition](https://www.gutenberg.org/cache/epub/26/pg26.txt) alongside the [starter](../expansion-v2/paradise-lost.md) and [four inline sheets](paradise-lost.json). The edition here is Milton, twelve-book text, Gutenberg 26. Spoilers follow.

## How to read the sheets

**The pendant world** · Satan crosses Chaos in Book II. The second route begins at the gates and represents the later construction in X. Keep the bridge off the fixed background so the earlier traveller has to cross without it. Eden occupies a magnified inset at right. No angle or length on this section establishes an orbit.

**Origin and kinship** · Read the infernal family as Sin’s retrospective speech at the gate. The incest marker identifies the relationship in that account. The divine connection uses its own edge type. The lower band gives Adam and Eve as a separate couple.

**Human day equivalents and reported intervals** · The first nine belongs to a pause at the lake. Raphael later counts the fall itself. Story ranks are local to this selection. A tie allows several unresolved intervals. The flood lies beyond the exit on the projected axis, even though Adam sees it before leaving.

**Access to the created world** · The wheel indexes stages of access clockwise. Its angle is an editorial ordering. Follow the radial labels to the matrix and compare the temporary passage in II with the later bridge in X.

## A claim to test

Does an astronomical argument in Book VIII settle which body moves? Keep the radial index separate from the vertical section. Neither supplies a physical model. Reverse the two nine-day episodes and the reading order survives but the story axis breaks.

| Reading order | Story band | Scene | Witness |
|---:|---:|---|---|
| 1 | 4 | Stunned on the lake | [Book 1 · 44–58](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 2 | 5 | Assembly | [Book 1 · 752–798](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 3 | 6 | Gates open | [Book 2 · Sin opens the gates](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 4 | 7 | Entry into Eden | [Book 4 · entry over the enclosure](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 5 | 8 | Raphael’s visit | [Book 5 · Raphael’s visit](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 6 | 1 | Abdiel refuses | [Book 5 · 805 to close](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 7 | 2 | Intervention | [Book 6 · 699 onward](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 8 | 3 | Nine days falling | [Book 6 · 871–879](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 9 | 4 | Seventh day | [Book 7 · days of creation, ending 581–592](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 10 | 9 | Eve takes fruit | [Book 9 · 780–794](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 11 | 10 | Adam joins her | [Book 9 · 996–1004](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 12 | 11 | Causeway | [Book 10 · bridge completed, 301–350](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 13 | 12 | Ascent | [Book 11 · Michael leads Adam upward](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 14 | 14 | Deluge in vision | [Book 11 · 748–850](https://www.gutenberg.org/cache/epub/26/pg26.txt) |
| 15 | 13 | Departure | [Book 12 · 625–649](https://www.gutenberg.org/cache/epub/26/pg26.txt) |

## Compilation and checks

The `sheets` array holds four complete version 1 map objects. Extract the maps without changing the zero-based source indices. On Linux with Node.js, run from the repository root.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/paradise-lost.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/paradise-lost.json'))['selfCheck'])"
```

The proof records 7 rendered card rectangles as ID, left, top, width and height. It checks separation between bands and between cards and union marks, reserving a 28-unit square at each union and eight units of clearance. Both timeline presets resolve all 15 events with disjoint label boxes. The 6 analytical stops use centers from the default `cosmology` scene. These checks cover the resting layout, leaving responsive label placement and alternate reader views for visual review. The self-check also rejects 14 mutations and pins the full sheet content to catch editorial drift.

The four SVG thumbnails occupy 1946, 2782, 1660, 2278 bytes respectively.
