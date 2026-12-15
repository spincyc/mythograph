# Anabasis · Two ends of a column

Separate a sighting from its relay, a review from the wider company and a proposed marriage from a union. Compare the outward march with the coastal return in discrete steps.

[Four inline sheets](anabasis.json) · [Starter and locator conventions](../expansion-v4/anabasis.md) · Dakyns · PG 1170 · [pg1170](https://www.gutenberg.org/cache/epub/1170/pg1170.txt)

## Reading the sheets

**When does the rear learn what the front has seen?** At [IV.VII L4658–4663](https://www.gutenberg.org/cache/epub/1170/pg1170.txt) the front sees the sea and the rear hears a puzzling noise. The message reaches the rear at L4680–4688. The shore comes later at IV.VIII L4843–4851. The itinerary uses separate sighting, report and arrival symbols.

**The coastal gap.** Show [eastern](https://pleiades.stoa.org/places/857183) and [western](https://pleiades.stoa.org/places/857185) candidates for Cerasus. The position is disputed. The V.III review of 8,600 under arms belongs on the unscaled itinerary, with neither place selected on the map. It cannot give a complete passenger count after the party divides. The map also leaves the inland gap between Issi and Trapezus unconnected.

**Households.** Dakyns I.I gives both sons and their parents. Separate parental links avoid any need to infer a ceremony. In II.IV L1989–1995 the bridegroom is Orontas. Leave the vanished prisoner of I.VI separate. The marriage exchange offered in VII.II supplies no further union.

**How far back?** The invitation and advice appear together in III.I. Their place before the Sardis assembly on this selective axis is inferred. The reading projection restores both after the seizure. Ranks imply no conversion of parasangs or treatment of a later editorial total as an additional march.

## Two orders for one record

Place Xenophon’s invitation and the consultation before assembly as backstory. The specific interval is open. The rear learns about the sea after the front sees it. The last transfer postdates the return reckoning.

Switch from `sequence` to `pages`. **Proxenus invites** moves behind **Assembly**. The third preset, `thread`, isolates movement.

| Passage rank | Story rank | Event | Witness |
|---:|---:|---|---|
| 1 | 3 | Assembly | I.II · L238–245 |
| 2 | 4 | First review | I.II · L283–290 |
| 3 | 5 | Tarsus | I.II · L401–409 |
| 4 | 6 | Reinforcements | I.IV · L584–600 |
| 5 | 7 | Goal revealed | I.IV · L664–680 |
| 6 | 8 | Cyrus dies | I.VIII · L1211–1226 |
| 7 | 9 | News arrives | II.I · L1518–1530 |
| 8 | 10 | Generals seized | II.V · L2249–2267 |
| 9 | 1 | Proxenus invites | III.I · L2528–2533 |
| 10 | 2 | Socrates advises | III.I · L2544–2552 |
| 11 | 11 | Successors | III.I · L2760–2764 |
| 12 | 12 | Snow losses | IV.V · L4217–4227 |
| 13 | 13 | Front sees sea | IV.VII · L4658–4663 |
| 14 | 14 | Rear receives word | IV.VII · L4680–4688 |
| 15 | 15 | Trapezus | IV.VIII · L4843–4851 |
| 16 | 16 | Ship and road | V.III · L5172–5179 |
| 17 | 17 | Under arms | V.III · L5180–5185 |
| 18 | 18 | Cotyora | V.V · L5465–5469 |
| 19 | 19 | Three divisions | VI.II · L6520–6526 |
| 20 | 20 | Calpe | VI.IV · L6694–6707 |
| 21 | 21 | Crossing | VII.I · L7294–7301 |
| 22 | 22 | Transfer | VII.VIII · L8925–8927 |

## Spatial evidence

The [anabasis frame](../cartography-v2/proj-classical-aegean-near-east.md) projects 15 pins. At 37° latitude the 200 km bar spans 110.097920978 drawing units. The check allows 0.0071 units for rounding. [Pleiades](https://pleiades.stoa.org/) supplies secondary reference coordinates under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the credits and record links with the derived coordinates. The literary identifications remain editorial. [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) supplies the modern coast for orientation. Simplification can move shorelines past port markers.

## Compilation and checks

Each element in `sheets` is a complete v1 map. Preserve its local source indices. The map, genealogy, timeline and itinerary thumbnails measure 3406, 2767, 1640, 1332 UTF-8 bytes respectively. Run from the repository root with Node.js and Python 3 on Linux.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/anabasis.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/anabasis.json'))['selfCheck'])"
```

The check reproduces 8 card rectangles from the renderer, reserves 28-unit squares for 2 union marks and requires eight units of clearance. The three presets verify label separation and event filters. The 13 analytical stops use centers of default scene hit regions. Fourteen mutations exercise layout, content, provenance and compiler failures. The coordinates describe the resting views. Inspect interactive reflow and alternate styles during integration.
