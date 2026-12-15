# Around the World in Eighty Days · Where the passengers part

Split the journey at Hong Kong and at the edge of the map. Reunite the travellers in Yokohama and recover the chapter that explains how Fogg could arrive in time.

[Four inline sheets](eighty-days.json) · [Starter and locator conventions](../expansion-v3/eighty-days.md) · Towle · PG 103 · [towle](https://www.gutenberg.org/cache/epub/103/pg103.txt) · [hetzel34](https://fr.wikisource.org/wiki/Page%3AVerne_-_Le_Tour_du_monde_en_quatre-vingts_jours.djvu/34) · [hetzel35](https://fr.wikisource.org/wiki/Page%3AVerne_-_Le_Tour_du_monde_en_quatre-vingts_jours.djvu/35) · [hetzel22](https://fr.wikisource.org/wiki/Le_Tour_du_monde_en_quatre-vingts_jours/Chapitre_22)

## Reading the sheets

**Which passenger took the Carnatic?** Passepartout boards alone. Fogg learns he has missed the ship. Track the signal off Shanghai in XXI, then inspect the delayed explanation of Fogg’s passage in XXIV. The joint circus cue belongs to both tracks. Their separation on the y-axis lets the reader select either passenger.

**The two clocks.** Towle VII gives conflicting weekdays for Suez. Compare the French [log](https://fr.wikisource.org/wiki/Page%3AVerne_-_Le_Tour_du_monde_en_quatre-vingts_jours.djvu/34) and [adjacent prose](https://fr.wikisource.org/wiki/Page%3AVerne_-_Le_Tour_du_monde_en_quatre-vingts_jours.djvu/35). The next conflict is the change of sailing from Hong Kong. Keep the implied 6 November beside the 7 November in [XXII](https://fr.wikisource.org/wiki/Le_Tour_du_monde_en_quatre-vingts_jours/Chapitre_22). Do not assign comparable elapsed hours to the ordinal itinerary.

**The two edges.** The two map routes meet at the 180th meridian. Their shared textual source is XXIV L4979–5018. Latitude 36° is an inferred drawing aid. The plate omits small transfer stops, and the line across India includes a gap in rail service. The Calcutta label follows the book, while its modern control uses Kolkata.

**Aouda’s family.** The first marriage is coerced in [XII–XIII](https://www.gutenberg.org/cache/epub/103/pg103.txt), L2232–2233 and L2335–2339. XVI L3065–3067 and XVIII L3540–3553 give two cousin statements. The latter makes Jeejeeh’s absence consequential. The proposal in XXXV sends Passepartout on the errand. Only XXXVII supplies the later wedding.

## Two orders for one record

Towle’s notebook and prose disagree at Suez. The narrative links the Carnatic to the evening of 6 November but XXII prints 7 November. Keep both. London arrival is Friday 20 December by XXXVII. No UTC axis.

Switch from `sequence` to `pages`. **Weekday learned** moves behind **Club door opens**. The third preset, `thread`, isolates passengers.

| Passage rank | Story rank | Event | Witness |
|---:|---:|---|---|
| 1 | 1 | Wager | Towle III, L506–621 |
| 2 | 2 | London train | Towle IV, L763–768 |
| 3 | 3 | Change in Paris | Towle VII, L1167–1171 |
| 4 | 4 | Suez notebook | Towle VII, L1181–1195 and French leaves 34–35 |
| 5 | 5 | Time gained | Towle IX, L1550–1564 |
| 6 | 6 | Rail break | Towle XI, L1891–1950 |
| 7 | 7 | Aouda rescued | Towle XIII, L2344–2533 |
| 8 | 8 | Hong Kong | Towle XVIII, L3472–3525 |
| 9 | 9 | New departure | Towle XIX, L3631–3643 |
| 10 | 11 | Ship missed | Towle XX, L3882–3898 |
| 11 | 12 | Off Shanghai | Towle XXI, L4386–4405 |
| 12 | 10 | Carnatic sails | Towle XXII, L4415–4449 and French XXII opening |
| 13 | 15 | Circus reunion | Towle XXIII, L4869–4888 |
| 14 | 13 | Steamer answers | Towle XXIV, L4897–4904 |
| 15 | 14 | Fogg in Yokohama | Towle XXIV, L4906–4910 |
| 16 | 16 | Two clocks agree | Towle XXIV, L4979–5018 |
| 17 | 17 | San Francisco | Towle XXIV, L5107–5110 |
| 18 | 18 | Liverpool | Towle XXXIII, L7324–7333 |
| 19 | 19 | Five minutes late? | Towle XXXIV, L7445–7456 and XXXVII L7868–7901 |
| 20 | 20 | Marriage proposed | Towle XXXV, L7636–7667 |
| 21 | 22 | Club door opens | Towle XXXVI, L7790–7807 |
| 22 | 21 | Weekday learned | Towle XXXVII, L7819–7860 |
| 23 | 23 | Wedding | Towle XXXVII, L7912–7930 |

## Spatial evidence

The [world frame](../cartography-v2/proj-global-circumnavigation-silk-road.md) projects 15 pins. At 0° latitude the 3000 km bar spans 94.323104833 drawing units. The check allows 0.0071 units for rounding. [GeoNames](https://download.geonames.org/export/dump/cities15000.zip) supplies secondary reference coordinates under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the credits and record links with the derived coordinates. The literary identifications remain editorial. [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) supplies the modern coast for orientation. Simplification can move shorelines past port markers.

## Compilation and checks

Each element in `sheets` is a complete v1 map. Preserve its local source indices. The map, genealogy, timeline and itinerary thumbnails measure 4773, 1985, 1677, 1332 UTF-8 bytes respectively. Run from the repository root with Node.js and Python 3 on Linux.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/eighty-days.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/eighty-days.json'))['selfCheck'])"
```

The check reproduces 5 card rectangles from the renderer, reserves 28-unit squares for 2 union marks and requires eight units of clearance. The three presets verify label separation and event filters. The 10 analytical stops use centers of default scene hit regions. Fourteen mutations exercise layout, content, provenance and compiler failures. The coordinates describe the resting views. Inspect interactive reflow and alternate styles during integration.
