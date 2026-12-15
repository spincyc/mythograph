# Les Misérables · Reading the torn coat

Trace the barricade descent into the sewer, then read the two newspapers alongside the torn coat. The date on the later issue stays separate from the death it reports.

Read the [edition](https://www.gutenberg.org/cache/epub/135/pg135.txt) alongside the [starter](../expansion-v3/les-miserables.md) and [four inline sheets](les-miserables.json). The edition here is Hugo, Hapgood translation, Gutenberg 135. Spoilers follow.

## How to read the sheets

**Surface and sewer** · The two bays preserve the starter’s regional and Paris diagrams. Plot its ordinal pair as [85 + 10x, 138 + 8y]. The right bay is a cutaway. The barricade and the underground entry share an x coordinate. The issue date, masked town names and later battlefield walk supply no street coordinates.

**Three households** · Read down from Gillenormand through his daughter to Marius. Cosette’s birth parents occupy a separate branch. The paid care arrangement and Valjean’s guardianship are distinct from descent. The fabricated parentage in the public papers is absent from the blood tree.

**1796–1833 with later narrative excursions excluded** · Reading order follows the part, book and chapter. Story ranks distinguish the two printed notices from the events discussed. Keep the battlefield walk of 1861 and the later barricades outside the 1832 route. The disputed Christmas day label remains at month precision.

**Evidence at the final interview** · Follow the two issue dates and the coat fragment through V.9.4. The first paper connects names. The second concerns Javert. The cloth lets Marius identify the supposed victim.

## A claim to test

Did Thénardier witness a murder below the city? In V.3.8 he interprets an unconscious body. In V.9.4 the supposed victim can test the fragment. For a second ambiguity, retain the December-only value at the inn. Compare Hapgood to [Testard II.3.1](https://fr.wikisource.org/wiki/Les_Mis%C3%A9rables/Tome_2/Livre_3/01) and [II.3.6](https://fr.wikisource.org/wiki/Les_Mis%C3%A9rables/Tome_2/Livre_3/06).

| Reading order | Story band | Scene | Witness |
|---:|---:|---|---|
| 1 | 3 | Arrival | [I.2.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 2 | 1 | First number | [I.2.6](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 3 | 4 | Paid care | [I.4.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 4 | 5 | Identity declared | [I.7.11](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 5 | 2 | Battlefield debt | [II.1.19](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 6 | 6 | Drapeau Blanc | [II.2.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 7 | 7 | December at inn | [II.3.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 8 | 8 | Convent | [II.8.8](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 9 | 9 | Written request | [III.3.4](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 10 | 10 | Name revealed | [III.8.20](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 11 | 11 | June 6 | [V.1.2](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 12 | 12 | Javert released | [V.1.19](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 13 | 13 | Descent | [V.1.24](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 14 | 14 | After the essay | [V.3.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 15 | 15 | Coat torn | [V.3.8](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 16 | 16 | Death of Javert | [V.4.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 17 | 18 | Marriage | [V.6.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 18 | 19 | Name disclosed | [V.7.1](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 19 | 17 | Moniteur issue | [V.9.4](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 20 | 20 | Coat matched | [V.9.4](https://www.gutenberg.org/cache/epub/135/pg135.txt) |
| 21 | 21 | Final visit | [V.9.5](https://www.gutenberg.org/cache/epub/135/pg135.txt) |

## Compilation and checks

The `sheets` array holds four complete version 1 map objects. Extract the maps without changing the zero-based source indices. On Linux with Node.js, run from the repository root.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/les-miserables.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/les-miserables.json'))['selfCheck'])"
```

The proof records 13 rendered card rectangles as ID, left, top, width and height. It checks separation between bands and between cards and union marks, reserving a 28-unit square at each union and eight units of clearance. Both timeline presets resolve all 21 events with disjoint label boxes. The 4 analytical stops use centers from the default `testimony` scene. These checks cover the resting layout, leaving responsive label placement and alternate reader views for visual review. The self-check also rejects 14 mutations and pins the full sheet content to catch editorial drift.

The four SVG thumbnails occupy 1436, 3731, 1908, 2402 bytes respectively.
