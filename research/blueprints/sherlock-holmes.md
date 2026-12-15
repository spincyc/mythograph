# Sherlock Holmes · A name on a wall

Trace Watson’s London introductions, step back to the Ferriers in Utah and test the readings of RACHE. Compare two concealed marriages without inventing a shared case calendar.

[Four inline sheets](sherlock-holmes.json) · [Starter and locator conventions](../expansion-v3/sherlock-holmes.md) · PG 244 and 2852 · [pg244](https://www.gutenberg.org/cache/epub/244/pg244.txt) · [pg2852](https://www.gutenberg.org/cache/epub/2852/pg2852.txt)

## Reading the sheets

**What can one inscription prove?** In [A Study in Scarlet](https://www.gutenberg.org/cache/epub/244/pg244.txt), set Lestrade’s unfinished name beside Holmes’s German reading, both in I.3. The inscription serves as one carrier with two readers. Hope’s later explanation in II.6 identifies misdirection. The separate police inquiry in II.7 accounts for the name that Holmes learned.

**London.** Watson’s abbreviated route joins three districts. The Criterion and the laboratory are omitted. Euston belongs to a press report. In [The Hound of the Baskervilles](https://www.gutenberg.org/cache/epub/2852/pg2852.txt), Waterloo and Paddington mark plans and Charing Cross is a postmark. Each of these references uses a one-stop route to avoid fabricating a walk. The Baker Street neighbourhood gives no address for the fictional flat. The Thames curve is an inferred orientation sketch.

**The missing branch.** Read the adoption and coerced marriage in the first band, then compare the last-heir claim in Hound chapter 3 with chapter 15. The second Rodger appears as Stapleton. Beryl’s presentation as his sister is a cover. The pedigree retains their marriage. The chart deliberately leaves the two cases independent and orders only the selected Scarlet episodes.

## Two orders for one record

Only this novel is ordered. The Utah events precede the London investigation. The final clue is Hope’s explanation in custody, distinct from the earlier act he describes. Keep the year of 4 March open.

Switch from `sequence` to `pages`. **Ferrier and Lucy** moves behind **The laboratory**. The third preset, `thread`, isolates london.

| Passage rank | Story rank | Event | Witness |
|---:|---:|---|---|
| 1 | 4 | Hotel | stud Part I · Chapter I L119–129 |
| 2 | 5 | Old acquaintance | stud Part I · Chapter I L131–138 |
| 3 | 6 | The laboratory | stud Part I · Chapter I L244–265 |
| 4 | 7 | The flat | stud Part I · Chapter II L409–420 |
| 5 | 8 | Gregson writes | stud Part I · Chapter III L840–859 |
| 6 | 9 | An unfinished name? | stud Part I · Chapter III L1148–1171 |
| 7 | 10 | A German noun | stud Part I · Chapter III L1240–1244 |
| 8 | 11 | Rance speaks | stud Part I · Chapter IV L1367–1394 |
| 9 | 12 | Ring notice | stud Part I · Chapter V L1603–1607 |
| 10 | 13 | Hope identified | stud Part I · Chapter VII L2502–2528 |
| 11 | 1 | Ferrier and Lucy | stud Part II · Chapter I L2882–2892 |
| 12 | 2 | Hope courts Lucy | stud Part II · Chapter II L3174–3204 |
| 13 | 3 | Forced marriage | stud Part II · Chapter V L3998–4031 |
| 14 | 14 | Hope explains | stud Part II · Chapter VI L4481–4489 |

## Spatial evidence

The [london frame](../cartography-v2/proj-europe-london-paris.md) projects 7 pins. At 51.511° latitude the 1 km bar spans 83.54483758 drawing units. The check allows 0.0071 units for rounding. [GeoNames](https://download.geonames.org/export/dump/GB.zip) supplies secondary reference coordinates under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the credits and record links with the derived coordinates. The literary identifications remain editorial.

## Compilation and checks

Each element in `sheets` is a complete v1 map. Preserve its local source indices. The map, genealogy, timeline and testimony thumbnails measure 1792, 2944, 1341, 2402 UTF-8 bytes respectively. Run from the repository root with Node.js and Python 3 on Linux.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/sherlock-holmes.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/sherlock-holmes.json'))['selfCheck'])"
```

The check reproduces 9 card rectangles from the renderer, reserves 28-unit squares for 2 union marks and requires eight units of clearance. The three presets verify label separation and event filters. The 5 analytical stops use centers of default scene hit regions. Fourteen mutations exercise layout, content, provenance and compiler failures. The coordinates describe the resting views. Inspect interactive reflow and alternate styles during integration.
