# War and Peace · Carts, captives and names

Compare the Rostov carts with Pierre’s separate journey, then replay two accounts of his liberation. The matrix totals five surname roots across all 365 chapters, including both epilogues.

Read the [edition](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) alongside the [starter](../expansion-v2/war-and-peace.md) and [four inline sheets](war-and-peace.json). The edition here is Tolstoy, Maude translation, Gutenberg 2600. Spoilers follow.

## How to read the sheets

**The approach to Moscow** · The bar applies at 57° N. Select Pierre or the convoy to follow distinct travellers. The third itinerary connects scenes of decision and warning in reading order. No traveller covers that entire line. Petersburg gives the opening reference point. Borodinó uses the village control g572278. This marker cannot resolve a specific combat site.

**Two generations and a child** · The middle row runs from Hélène through Pierre, Natasha, Nicholas and Mary. Read Pierre’s two marriages separately. Andrew and Natasha’s engagement and the approach that Mary declines are absent from the marriage marks. Little Nicholas is the child of Andrew and Lise.

**1805–1820 in the Maudes’ text** · The dance and the stroke overlap explicitly. The two accounts in Book 14 share a rank only for Pierre’s release. The march precedes that release even though the text names him among the rescued before returning to his march. Preserve dates as printed.

**Five surname roots** · Read each row as root matches. An adjective can count. A given name alone contributes nothing. A zero never establishes absence.

## A claim to test

Can a name count establish who stood beside Pierre? The plate counts letter sequences. Check the account in Book 14, chapters 11–15, before assigning anyone to the liberation scene. One release generates two separate disclosures.

| Reading order | Story band | Scene | Witness |
|---:|---:|---|---|
| 1 | 1 | Petersburg salon | [Book 1, ch. 1](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 2 | 2 | Dance | [Book 1, ch. 21](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 3 | 2 | Sixth stroke | [Book 1, ch. 21](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 4 | 4 | 1809 transition | [Book 5, ch. 22](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 5 | 3 | 1808 retrospect | [Book 6, ch. 7–10](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 6 | 5 | Smolensk errand | [Book 10, ch. 4](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 7 | 6 | Mozhaysk | [Book 10, ch. 20](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 8 | 7 | Borodino | [Book 10, ch. 30–32](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 9 | 9 | Filí council | [Book 11, ch. 4](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 10 | 8 | Battle revisited | [Book 11, ch. 8](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 11 | 10 | Moscow | [Book 11, ch. 10](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 12 | 11 | Carts yielded | [Book 11, ch. 16–17](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 13 | 12 | At the halt | [Book 11, ch. 30–32](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 14 | 13 | Captive departure | [Book 13, ch. 13–14](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 15 | 15 | Release announced | [Book 14, ch. 11](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 16 | 14 | March revisited | [Book 14, ch. 12–14](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 17 | 15 | Release experienced | [Book 14, ch. 15](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 18 | 16 | Marriage | [First Epilogue, ch. 5](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |
| 19 | 17 | Waiting for Pierre | [First Epilogue, ch. 9](https://www.gutenberg.org/cache/epub/2600/pg2600.txt) |

The [projection pack](../cartography-v2/proj-russia-nordic-central-europe.md) supplies frame `russia`, the local scale bar and GeoNames records for all 8 markers. The sheet uses the stored control targets. The [Natural Earth land mask](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) was clipped beyond the neatline. The JSON records the original GeoJSON digest. These modern reference points and generalized shores are secondary evidence. Individual houses, military positions and historical road geometry remain unresolved.

## Compilation and checks

The `sheets` array holds four complete version 1 map objects. Extract the maps without changing the zero-based source indices. On Linux with Node.js, run from the repository root.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/war-and-peace.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/war-and-peace.json'))['selfCheck'])"
```

The proof records 13 rendered card rectangles as ID, left, top, width and height. It checks separation between bands and between cards and union marks, reserving a 28-unit square at each union and eight units of clearance. Both timeline presets resolve all 19 events with disjoint label boxes. The 7 analytical stops use centers from the default `matrix` scene. These checks cover the resting layout, leaving responsive label placement and alternate reader views for visual review. The self-check also rejects 14 mutations and pins the full sheet content to catch editorial drift.

The four SVG thumbnails occupy 2469, 4007, 1834, 9989 bytes respectively. The matrix catalogue preview uses the top-left 720 × 490 window so the generated icon stays under 10,000 bytes. The plate itself retains the full 1400 × 960 grid.
