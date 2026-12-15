# Anna Karenina | The distance between households

[Data and executable checks](anna-karenina.json) · [Garnett translation, PG 1399](https://www.gutenberg.org/cache/epub/1399/pg1399.txt) · [Wave 19 ranking](../expansion-v3/ranking.md)

**Begin with an unreliable appointment.** Reading a telegram, Stiva tells Matvey his sister will arrive tomorrow (237–239). He tells Dolly she is coming today (547–548). Keep both forecasts attached to their listeners. The difference appears within this English witness. Resolving it would require more evidence.

The complete reading index covers 239 chapters. Ranges run from each chapter heading through its last nonblank line. The 55 scene anchors select intervals inside those ranges. All line numbers refer to the March 2025 plain text, including the licence header. The linked scenes contain spoilers.

| Part | Chapters | Heading line | A question to carry forward |
|---|---:|---:|---|
| I | 34 | 57 | What can Kitty read across a quadrille at 4112–4150? |
| II | 35 | 5833 | What can Anna learn across a racecourse at 10536–10578? |
| III | 32 | 11868 | Which resolutions disappear when Levin recognizes Kitty at 13849–13857? |
| IV | 23 | 17439 | Who sees the answer before the chalk exchange ends at 19641–19686? |
| V | 33 | 21522 | How much time does the narrator skip between adjacent chapters at 22582–22589? |
| VI | 32 | 26969 | What can Vronsky claim for Annie at 30739–30751? |
| VII | 31 | 32777 | Which early death returns to Anna at 37504–37510? |
| VIII | 19 | 37549 | Whose report tells us where Annie now lives at 38017–38024? |

## Three plates

1. **Household score.** Lay out the three reading lanes against a common chapter ruler. Link the two views of Bologova at 5196 and 5297 to a single stop. In the wedding to Italy cut the second scene looks back over three months. Keep that retrospective span off the newlyweds’ elapsed clock. At the last station jump from 37507 to 3296. The guard’s failure to hear the train has two possible explanations.
2. **Who can see the fall?** The [Wave 17 blocking](../diagrams-v3/blocking.md) dataset samples the aftermath. Select Anna’s sight, then Stiva’s hearing. The first sample records two unheard calls and a blocked view. The next allows the messenger to be seen and heard. Karenin sees Anna weep. Leave the reverse sightline open. Do not infer knowledge of the mare’s injury at the instant of the fall. Even the rider learns that later (10011).
3. **Annie’s family.** Pin the younger Anna, identified at 30309. Vronsky describes his own paternity and reports legal attribution to Karenin. The countess later reports the child’s transfer. Switch on the care edge only after that account. These are statements in the novel. The parent graph makes no independent legal determination.

## Spatial control and replay

The [GeoNames dump](https://download.geonames.org/export/dump/) supplies thirteen modern locality controls, reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Row 463355](https://www.geonames.org/463355/) includes Obiralovka among its alternate names. Treat the coordinate as a settlement proxy. The precise platform remains unlocated. Kashin supplies a namesake only. Keep the rejected Tashkend appointment and planned Kursk escort off the completed itinerary. Venice, Rome and Naples are reported visits. Their listing alone does not determine a route.

Show the three estates in an unscaled inset. Give the two spokes from Pokrovskoe their textual qualifiers, nearly forty miles at 12974 and hardly fifty at 27997. The latter endpoint is a contextual identification. Neither distance fixes an azimuth.

Run the first command offline. The second also checks file and passage hashes, chapter headings and, when present, the decompressed GeoNames rows.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/expansion-v4/anna-karenina.json"))["selfCheck"])'
MYTHOGRAPH_PG_DIR=.scratch/w25 /usr/bin/python3 -c 'import json;exec(json.load(open("research/expansion-v4/anna-karenina.json"))["selfCheck"])'
```
