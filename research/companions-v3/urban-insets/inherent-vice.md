# Inherent Vice | Finding Gordita in the fog

In the [opening excerpt](https://prhcomics.com/book/?isbn=9780143117568), Doc remembers a foggy drive. Shasta leaves and he sits on the Esplanade. At the other end of the book [the fog leaves the exit uncertain](https://inherent-vice.pynchonwiki.com/wiki/index.php?title=Chapter_21#Page_368). Begin and end with an unscaled strip for Gordita. Crossfade the uphill lights into gaps in the traffic. Leave the last turn open.

## Reading the seven insets

| Panel | Controls | Metres per pixel | Reader action |
|---|---:|---:|---|
| shore | 10 | 8.25 | Compare real piers north to south. Turn on Mira Costa as a clue to the model. |
| airport | 4 | 10.0 | Place El Segundo beside the airport without selecting a terminal. |
| basin | 5 | 14.0 | Compare Gardena with Compton. Keep the fictional development outside both pins. |
| port | 6 | 13.0 | Read the bridge west to east, then hide the link to test whether an actual crossing is attested. |
| civic | 4 | 2.25 | Locate vanished Parker Center between civic landmarks. Use a separate historic-site glyph. |
| west | 5 | 7.25 | Open the Santa Monica address card, then step forward to Venice. |
| uptown | 5 | 10.25 | Distinguish conversational Hancock Park, the disputed hotel walk and the network diagram. |

Each inset has its own 1400 × 960 plane. Project the 39 [GeoNames references](https://download.geonames.org/export/dump/US.zip) in the paired JSON, draw one focus halo at a time and preserve the original sheet points solely for navigation. A city point gives orientation. Never convert it into an address. The metre radii are editorial allowances for scale and uncertainty. GeoNames data are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Street checks that change the reading

* The [chapter 15 annotation](https://inherent-vice.pynchonwiki.com/wiki/index.php?title=Chapter_15#Page_256) names Manhattan Beach in its own right. Keep Doc’s house, office and pier distinct from the comparator. The [Hermosa walking tour, stop 22](https://www.hermosabeachhistoricalsociety.org/_files/ugd/e614b0_589ec82e7e5e4e45850f1433118b6316.pdf#page=1) puts the Lighthouse at 30 Pier Avenue. Use a jazz club card here. Point Fermin Lighthouse is down the coast.
* [Zucky’s](https://www.laconservancy.org/learn/historic-places/zuckys/) belongs at 431 Wilshire Boulevard in Santa Monica. Both establishments have address cards pending corroborated frontage coordinates. Withhold a polyline for [the walk past Chateau Marmont](https://inherent-vice.pynchonwiki.com/wiki/index.php?title=Chapter_10#Page_158) because the annotation challenges the street connection.
* The [1969 UCLA transmission](https://newsroom.ucla.edu/releases/internet-50-symposium-ucla) supports the historical context for chapter 4. The present map’s Boelter Hall label stays on the context layer. A network endpoint alone cannot place Fritz or Doc in room 3420.

## Audit boundary

Penguin Random House, ISBN 9780143117568, online opening excerpt only. No access to a complete licensed novel. All page numbers belong to the secondary Pynchon Wiki annotations, with no edition conversion. Live sheet labels document existing choices. No film geography, token offsets, author addresses, street survey or assumption of unchanged 1970 footprints.

The JSON holds four directly checked excerpt anchors, sixteen secondary entries, eight historical notes, five inferred transitions and thirty live joins. Run its Python selfCheck from the repository root. Setting MYTHOGRAPH_URBAN_DIR to a directory with US.txt adds streaming digest and row verification. Nine mutations test misplaced pins, evidence upgrades, invented geometry and broken joins.
