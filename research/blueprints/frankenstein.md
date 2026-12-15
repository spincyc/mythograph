# Frankenstein · What Walton can record

Follow the Rhine journey on the European frame and return to the ice through Walton’s record. The family sheet preserves two foster ties, separate biological parents and a creation edge.

Read the [edition](https://www.gutenberg.org/files/84/84-h/84-h.htm#letter1) alongside the [starter](../expansion/frankenstein.md) and [four inline sheets](frankenstein.json). The edition here is Shelley, revised text, Gutenberg 84. Spoilers follow.

## How to read the sheets

**University and Rhine journeys** · The local bar is calibrated at 52° N. Chapter 3 takes Victor from Geneva to Ingolstadt. Chapters 18–19 return to Geneva as the origin for a new journey. The Rhine route samples Cologne and Rotterdam before crossing to England. Intermediate towns are omitted. The unnamed island, Irish landing, glacier shelter and Arctic pursuit stay off this regional sheet.

**Fostering and creation** · Caroline and Alphonse foster Elizabeth in this witness. Their three sons descend from their union. Victor’s line to the creature is creation. His marriage to Elizabeth has its own medallion.

**Letters dated 17— and nested accounts** · Walton’s early letters and the pursuit may overlap. Group them in separate bands without deriving a common year. The creature’s confession concerns a death already announced by letter. Its departure leaves the intended death unobserved.

**Who modifies the record?** · Trace the rescue, the granted hearing and the corrected manuscript. Victor’s editorial access complicates any claim that the record reproduces one voice unchanged.

## A claim to test

Can the [1818 witness](https://www.gutenberg.org/files/41445/41445-h/41445-h.htm) be selected without changing the graph? Volume I, chapter I of that edition gives Alphonse’s sister a maternal role. Rebuild the parent links when the edition changes. The current layout follows the revised version throughout.

| Reading order | Story band | Scene | Witness |
|---:|---:|---|---|
| 1 | 14 | First letter | [Letter 1](https://www.gutenberg.org/files/84/84-h/84-h.htm#letter1) |
| 2 | 15 | Guest aboard | [Letter 4](https://www.gutenberg.org/files/84/84-h/84-h.htm#letter4) |
| 3 | 1 | Elizabeth joins | [Chapter 1](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap01) |
| 4 | 2 | Ingolstadt | [Chapter 3](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap03) |
| 5 | 3 | Animation | [Chapter 5](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap05) |
| 6 | 7 | William’s death | [Chapter 7](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap07) |
| 7 | 8 | Hearing granted | [Chapter 10](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap10) |
| 8 | 4 | First shelter | [Chapter 11](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap11) |
| 9 | 5 | Safie arrives | [Chapter 13](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap13) |
| 10 | 6 | William killed | [Chapter 16](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap16) |
| 11 | 9 | Rhine journey | [Chapter 18](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap18) |
| 12 | 10 | Work destroyed | [Chapter 20](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap20) |
| 13 | 11 | Wedding | [Chapter 22](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap22) |
| 14 | 12 | Elizabeth dies | [Chapter 23](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap23) |
| 15 | 13 | Pursuit | [Chapter 24](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap24) |
| 16 | 16 | Revised record | [Chapter 24](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap24) |
| 17 | 17 | Victor dies | [Chapter 24](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap24) |
| 18 | 18 | Departure | [Chapter 24](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap24) |

The [projection pack](../cartography-v2/proj-europe-london-paris.md) supplies frame `europe`, the local scale bar and GeoNames records for all 6 markers. The sheet uses the stored control targets. The [Natural Earth land mask](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) was clipped beyond the neatline. The JSON records the original GeoJSON digest. These modern reference points and generalized shores are secondary evidence. Individual houses, military positions and historical road geometry remain unresolved.

## Compilation and checks

The `sheets` array holds four complete version 1 map objects. Extract the maps without changing the zero-based source indices. On Linux with Node.js, run from the repository root.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/frankenstein.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/frankenstein.json'))['selfCheck'])"
```

The proof records 12 rendered card rectangles as ID, left, top, width and height. It checks separation between bands and between cards and union marks, reserving a 28-unit square at each union and eight units of clearance. Both timeline presets resolve all 18 events with disjoint label boxes. The 4 analytical stops use centers from the default `testimony` scene. These checks cover the resting layout, leaving responsive label placement and alternate reader views for visual review. The self-check also rejects 14 mutations and pins the full sheet content to catch editorial drift.

The four SVG thumbnails occupy 4804, 3788, 1794, 2402 bytes respectively.
