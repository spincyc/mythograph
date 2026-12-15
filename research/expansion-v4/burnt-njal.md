# Burnt Njal | What survives a settlement?

[Evidence and executable checks](burnt-njal.json) · [Dasent’s translation, Gutenberg 597](https://www.gutenberg.org/cache/epub/597/pg597.txt) · [Wave 19 selection](../expansion-v3/ranking.md)

Open the purse twice. Gunnar pays Njal twelve ounces for Swart. When the direction of the claim reverses, he recognizes the silver Njal hands back. The men remain friends and the deaths continue. That distinction between a settled claim and a continuing quarrel shapes the whole atlas.

## Read the two households

Use the 158 numbered headings as the reading axis. The eight sections and the 61 selected events in the JSON let a reader enter midway. Line numbers start at the Gutenberg file header. Chapter 61 contains a numbered footnote at line 5537. Treating it as a heading would start the book over.

| Start | Open beside it | Question |
|---|---|---|
| Unna separates at the Hill of Laws, chapter 7, lines 716–730 | Gunnar returns her money in 24, lines 2052–2056. Her son is introduced in 25, lines 2062–2072. | Which Mord is her father, and which one later harms her kin? |
| Hallgerda and her daughter sit together in 34, lines 2762–2768 | The second betrothal moves the women in 2815–2820. The next seating dispute erupts in another household, 2833–2865. | Who has authority over the crossbench in each house? |
| The agreement requires three winters abroad in 73, lines 6453–6456 | Gunnar turns back in 74, lines 6526–6535. Hallgerda remembers the blow of 4190 at lines 6772–6774. | Which obligations remain when he reaches home? |
| Kettle takes Thrain’s son into his care in 92, lines 8714–8725 | Njal takes over in 93, lines 8756–8765. His own son Hauskuld dies in 103, lines 9602–9611. The foster-son dies in 110, lines 10130–10143. | Which death puts Flosi’s cloak into Hildigunna’s hands? |
| The award in 144, lines 14750–14776, excludes compensation for Kari’s son Thord | The closing list, lines 16551–16554, names another Thord by Hildigunna. | What would go wrong if a reader searched by name alone? |

Keep the 43 cast cards separate by ID. The 55 typed links are selective. Use only parent edges to assign generations. Show fosterage in the order of the offers. The chapter 20 count of six children belongs to the marriage described there. The separate Rodny link at 10533–10535 keeps Hauskuld Njal’s son visible without forcing him into that count.

## Place the journeys

Open southern Iceland first, then fit the voyage endpoints on a separate Atlantic view. The [Icelandic saga](https://www.sagadb.org/brennu-njals_saga.is) supports matching the English farm names with their Icelandic forms. Compare chapters 19, 20, 94 and 158. The [GeoNames](https://www.geonames.org/) controls use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The twenty records retain their feature IDs and longitude before latitude. They identify candidates for orientation. The historic building footprints, roads and fords remain unknown.

In chapter 125, two uses of *Sand* acquire different names in the notes at lines 11677–11678. Show the glacier on the left as a sighting. A river marker represents the feature as a whole. For the Hill of Laws, offer both proposals described by [Þingvellir National Park](https://www.thingvellir.is/fraedsla/saga/loegberg/). A click on the modern rock should bring up the disagreement.

After judgment, separate the pilgrimages. Flosi reaches Rome at 16480. Kari receives absolution in an unnamed place at 16501–16504 and reaches Dover on his way back. After the wreck at Ingolf’s Head, follow Kari to the high seat beside Flosi. The disappearance of Flosi’s last ship belongs to a later report. Keep its destination blank.

## Three plates

1. **The silver ledger** pairs opposite payments across chapters 36–45. Draw a solid return arc only between the first two entries. Lines 3170–3171 identify the same money. Equal later amounts do not establish coin identity. The hundreds in silver have their own scale. Skiolld receives no price.
2. **The hall** uses the [Wave 17 blocking schema](../diagrams-v3/blocking.json). Step from the audible exchange at the door to the group under the hide and then to the roof. On the final beat the reader knows Kari has escaped. The onlookers debate what they saw. Toggle their perspective and suppress the identification.
3. **The Fifth Court** starts with four twelves at lines 9468–9474. Remove six for each party. If the defendant declines, let the plaintiff remove the second six. Replay lines 14396–14404 without that substitution. Forty-two remain where thirty-six should judge. Keep the eventual award separate from the challenged judgment. This models the saga’s account of procedure.

## Replay

The English file was checked directly. The Icelandic text serves as a toponym comparison. The atlas does not claim an independently dated historical chronology. The JSON pins the bytes of the English file and the two GeoNames extracts. Passage digests use the selected lines joined by a single LF without a trailing newline.

Run from the repository root. For full replay set `MYTHOGRAPH_PG_DIR` to a directory containing `597.txt`. Include the matching `IS.txt` and `cities1000.txt` to repeat the geographic lookup.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v4/burnt-njal.json"))["selfCheck"])'
```
