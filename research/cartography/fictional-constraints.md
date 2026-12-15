# What the journey actually measures

55 constraints across 19 collections accompany 2,313 atlas fields for review. The Westeros scale makes a part of the Wall longer than the whole. An Earthsea control shows the risk of confusing a report’s subject with its origin. [Structured evidence](fictional-constraints.json) · [atlas revision](https://github.com/spincyc/mythograph/tree/2b37264714503e9594810ba2f6384fc356373f25).

## Evidence and coverage

This graph is not a full extraction from every volume. The 35-sheet metadata search covers geography notes, selection limits and route note/time strings. Only the three cited Rifters editions have complete PDF lexical sweeps. Missed synonyms, line breaks, source variants and nonliteral matches remain. Do not import lexical hits as evidence.

The directed graph uses explicit start and end records. Test directions from the start toward the destination. Preserve the speaker and the reference frame when switching between map, section and chronology. A time spent waiting or asleep is evidence of duration, with no automatic speed constraint.

## Two apparent conflicts

* **Westeros** · The atlas [scale](../../data/asoiaf/geography.json) gives 300 leagues per 120 drawing units. The [three garrisons](../../data/asoiaf/places.json) span 162.003 units between western and eastern posts. Under a uniform scale even their chord would require 405 leagues. [Martin’s archived response](https://www.westeros.org/Citadel/SSM/Category/P397) gives 100 for the whole. To fit just the chord the bar would need at least 486.01 units for 300 leagues, ignoring bends. Disable the mileage readout pending a scale and projection check. No single castle move follows.
* **Earthsea** · The [opening](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf#page=23) places a report travelling north to Gont. Atuan sits 62 design units north of Gont on the [sheet](../../data/earthsea/places.json). The report concerns raids on the Torikles and Torheven. Atuan belongs to the invaders’ archipelago and serves as a deliberately wrong control. Reject the substitution. Keep the bearing on the report and its origin open.

## Collation by collection

### The Lord of the Rings

Cross-check Appendix B before promotion. The three intervals count calendar differences. No rate can be read from this sheet.

* **Secondary** · Bree → Weathertop · Include intervening nights and rests. Test approximate eastward progression. (days = 6) [TA 3018, 30 September departure to 6 October camp attack](https://tolkiengateway.net/wiki/Third_Age_3018)
* **Secondary** · Weathertop → Last Bridge · Include intervening nights and rests. Test approximate eastward progression. (days = 7) [TA 3018, 6 October attack to 13 October crossing](https://tolkiengateway.net/wiki/Third_Age_3018)
* **Secondary** · Last Bridge → Ford of Bruinen · Include intervening nights and rests. Test approximate eastward progression. (days = 7) [TA 3018, 13 October crossing to 20 October escape](https://tolkiengateway.net/wiki/Third_Age_3018)
* **Primary** · Lake-town → Erebor · Compare lake and mountain orientation in the published map. Do not assume the orientation of Thrór’s map. [Wilderland, Long Lake and Lonely Mountain](https://www.tolkienestate.com/painting/maps/)

### A Song of Ice and Fire

Keep west-to-east order, review the league bar. Check A Game of Thrones, Tyrion III and Jon VI against the printed text before changing canonical distances.

* **Secondary** · Shadow Tower → Eastwatch-by-the-Sea · The endpoints bound only part of the Wall. Even the straight chord must fit its total length in a uniform metric. (maximum = 100, unit = league, milesPerLeague = 3) [Size of Westeros, Wall length and unit conversion. Wall, garrisons](https://www.westeros.org/Citadel/SSM/Category/P397) · [A Wiki of Ice and Fire, Wall, geography and garrisons, citing Tyrion III and Jon VI](https://awoiaf.westeros.org/index.php/Wall)
* **Secondary** · Castle Black → Eastwatch-by-the-Sea · Check the order separately from scale. [Wall, geography and eastern garrison](https://awoiaf.westeros.org/index.php/Wall)

### The Wheel of Time

The words up and down motivate an orientation test, with no measured separation. Local farming limits need land polygons.

* **Primary** · Westwood → Emond's Field · The farm road runs in forest. Trees thin into the village even as winter weather lingers. [Ch. 1, wind, cart and village edge](https://us.macmillan.com/books/9781250768681/theeyeoftheworld/)
* **Primary** · farms → Sand Hills · The few farms run out miles before the hills. No specific mileage or indication of walking speed. [Ch. 1, western farms](https://us.macmillan.com/books/9781250768681/theeyeoftheworld/)
* **Inferred** · Emond's Field → Watch Hill · Test village order as an interpretation of the direction word. [Ch. 1, Rand’s account of other villagers’ range](https://us.macmillan.com/books/9781250768681/theeyeoftheworld/)
* **Inferred** · Emond's Field → Deven Ride · Test village order as an interpretation of the direction word. [Ch. 1, Rand’s account of other villagers’ range](https://us.macmillan.com/books/9781250768681/theeyeoftheworld/)

### Malazan

Preserve the forest fork at local resolution. Do not snap unlocated trail branches to the nearest sampled port.

* **Inferred** · Hiroth → Letheras · The southern people and the Edur provide a directional cue. Towns stand in for regions for this test only. [Ch. 1, Trull on the Letherii](https://us.macmillan.com/books/9781429926935/midnighttides/)
* **Primary** · forest trail → westerly fork · A westerly fork is local to the encounter. Retain snow and forest separately from the regional climate. [Ch. 1, departure past Trull](https://us.macmillan.com/books/9781429926935/midnighttides/)
* **Primary** · settlement → western forest · Forest west, mountains south. The referent is local. [Ch. 1, description of the solitary wanderer](https://us.macmillan.com/books/9781429926935/midnighttides/)

### Dune

The globe and planar polar projection differ. On the atlas left panel north is inward. Forest and desert inserts belong to other periods.

* **Primary** · 60 N → 70 S · The Baron points to ripples and the lack of blue water. His visual claim is about the globe. (degreesNorth = [-70, 60]) [Book I, the Baron shows the globe to Piter and Feyd](https://www.everand.com/book/768014327/Dune)
* **Primary** · Caladan river → Atreides farmlands · Retain green farmland in the Caladan view. A bend toward the south gives no direction of flow. [Book I, window view of southern bend](https://www.everand.com/book/768014327/Dune)
* **Primary** · Caladan → Arrakeen · A cavern in the dream cannot prove a physical arrival. [Book I, Paul falls asleep after the visit](https://www.everand.com/book/768014327/Dune)

### Earthsea

Height is measured above sea level. Check the Northward Vale in section separately from the island plan.

* **Primary** · Gont summit → Northeast Sea · A one-mile summit height cannot calibrate inter-island distance. (miles = 1) [Printed p. 7, opening](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)
* **Primary** · Ten Alders → River Ar · Above are forest, rock and snow. Below are farmland and towns at river bends. [Printed p. 7, village description](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)
* **Primary** · Torikles and Torheven raids → Gont · The report travels north to Gont. The relay point remains unstated. [Printed p. 14, previous year’s raids](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)
* **Primary** · Spevy → East Port · The next movement after Spevy is to East Port on Gont. Keep East Port distinct from the generic Gont Port pin. [Printed p. 14, after the report](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)
* **Primary** · East Port → River Ar mouth · The sea voyage ends before the ascent of the Vale. [Printed p. 14, ships left at river mouth](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)
* **Primary** · River Ar mouth → Northward Vale · Split the inland parties above the place where the ships remain. [Printed p. 14, dispersal](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)
* **Inferred** · Gont → Atuan · Negative control. Substituting an island of the invaders for the sites of the prior raids gives the wrong sign. [Printed p. 14, PDF p. 23, Kargad raiders and news](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf)

### The First Law

A local fall needs a section marker. Beyond the Crinna is a regional label. It cannot resolve a specific cliff.

* **Primary** · cliff edge → foaming river · Wet bank and river far below. No measured height or compass direction. [The End, Logen hangs over the edge](https://joeabercrombie.com/books/the-blade-itself/)

### The Realm of the Elderlings

Keep Moonseye as the first narrated memory, and mark the earlier journey as unobservable by this testimony.

* **Primary** · unremembered approach → Moonseye · Rain, fading light and cold paving locate the memory. Its status as direct or retold stays open. [Opening, uncertainty about the six-year-old’s memory](https://prhcomics.com/book/?isbn=9780593722824)
* **Disputed** · Moonseye → Buckkeep · The acknowledged dependence on retelling cannot date a continuous trek to the court. [Opening, possible retellings by servants](https://prhcomics.com/book/?isbn=9780593722824)

### The Second Apocalypse

Represent a curve along a shore. The compass point describes the advancing host within the passage.

* **Primary** · Swaranûl → Neleöst shore · The host advances on a northwestern arc. The shore’s northeast label concerns the sea, a different origin. [Late Summer 20 New Imperial Year, northeast shore of the Neleöst](https://www.grimdarkmagazine.com/excerpt-r-scott-bakkers-great-ordeal/)
* **Primary** · Horde front → scattered retreat · Some retreat south and east. Retain a separate group edge. [Same heading, movement of Sranc](https://www.grimdarkmagazine.com/excerpt-r-scott-bakkers-great-ordeal/)

### The Bas-Lag Trilogy

Keep offshore sight, arrival and capture distinct. The city submap can test another type of topology.

* **Primary** · Qé Banssa → Salkrikaltor coastline · A coastline is visible on the second evening. The reef pin cannot replace the horizon. (evening = 2) [The Scar ch. 1, second evening after departure](https://www.everand.com/book/769299797/The-Scar)
* **Secondary** · Tar and Canker → Gross Tar · West and north feeders are represented by separate paths entering the estuarine water polygon. Verify the confluence before merging endpoints. [Perdido Street Station frontispiece, pending primary collation. Atlas geography note, Strack Island](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bas-lag-new-crobuzon/geography.json)

### The Books of Babel

The railhead is a schematic stop, not proof of a terminus visit. The upper levels need separate coverage.

* **Inferred** · Isaugh → Tower Railhead · Days on rails precede an enforced walk. They see no station at the halt. The named endpoints are atlas proxies. [Opening, last halt and conductor](https://universeinwords.blogspot.com/2015/05/spotlight-senlin-ascends-by-josiah.html)
* **Primary** · last train car → unmarked halt · Traffic blocks further rail travel. No exact day count. (mode = rail) [Opening, first paragraph](https://universeinwords.blogspot.com/2015/05/spotlight-senlin-ascends-by-josiah.html)

### Gormenghast

The recollection gives a direction of climb and a wall exposure. An elevation has no compass axis.

* **Primary** · castle → Tower of Flints · Sepulchrave climbed into the tower. No stair length follows. [PDF p. 10, retrospective on the Earl](https://cdn.penguin.co.uk/dam-assets/books/9780749394820/9780749394820-sample.pdf)
* **Primary** · sunlight → southern walls · The exposure belongs to windows in a wall. It cannot orient every room in the section. [PDF p. 12, windows](https://cdn.penguin.co.uk/dam-assets/books/9780749394820/9780749394820-sample.pdf)

### Piranesi

Test the final entrances independently. Tidal Surge Chambers is a conjectural intermediary. A single incoming route hides direction and order.

* **Primary** · Ninth Vestibule → beehive statue · The perch is fifteen metres above the pavement. The measurement is local. (metres = 15) [Part I, opening, climb](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/)
* **Primary** · Far Eastern Halls → Ninth Vestibule · Record the stair and order. Do not collapse the wave origins. (order = 1, stair = easternmost) [Opening, arrival 1](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/)
* **Primary** · Western Halls → Ninth Vestibule · Record the stair and order. Do not collapse the wave origins. (order = 2, stair = westernmost) [Opening, arrival 2](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/)
* **Primary** · Northern Halls → Ninth Vestibule · Record the stair and order. Do not collapse the wave origins. (order = 3, stair = middle) [Opening, arrival 3](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/)

### The Solar Cycle

Keep the gate, wall and water in the walk graph. Do not identify the projected route with the first return.

* **Primary** · locked gate → Citadel · Thousands of paces of wall run uphill. The narrator postpones that walk. (unit = pace) [The Shadow of the Torturer, ch. 1, wall and slum](https://us.macmillan.com/books/9781250827043/shadowclaw/)
* **Inferred** · Gyoll (swim) → Necropolis · Compare the atlas join to the river memory. Fog does not specify the distance from the bank. [Ch. 1, river fog and return through the gate](https://us.macmillan.com/books/9781250827043/shadowclaw/)

### The Sun Eater

Do not divide projected galactic separation by experienced time. The elapsed interval includes multiple intervening episodes.

* **Primary** · Emesh → Pharaoh waking · Hadrian reckons forty-eight years since Emesh, twelve lived. (calendarYears = 48, livedYears = 12) [Howling Dark, waking and imperial year 16219](https://astrapublishinghouse.com/howling-dark-read-now/)
* **Primary** · Pharos → Pharaoh waking · Acquisition on Pharos does not establish the ship’s position on waking. [Opening, recovery of memory](https://astrapublishinghouse.com/howling-dark-read-now/)

### The Expanse

Show a signal rather than a travelling character until an independent departure is attested.

* **Primary** · Lagrange-5 → Tycho Station · Compare residential ring diameters. This gives no centre-to-centre separation. (ratio = 3) [Persepolis Rising, German sample PDF p. 18, Drummer](https://content.penguinrandomhouse.de/content/edition/excerpts_extended/Leseprobe_978-3-453-31942-4.pdf)
* **Primary** · Medina Station → Lagrange-5 · Medina is home and the source of a message. The receiving station is in Sol. [PDF pp. 20–21, traffic control](https://content.penguinrandomhouse.de/content/edition/excerpts_extended/Leseprobe_978-3-453-31942-4.pdf)

### Red Rising

Nested vertical measurements in the mine have different endpoints. Do not sum them to give a global depth.

* **Primary** · perch → working face · Keep the approximate vertical offset local to Lykos. (metres = 90) [Opening Helldiver shift, control seat](https://www.everand.com/book/769546524/Red-Rising)
* **Primary** · rescue line start → shaft end · Keep the shaft length local to Lykos. (metres = 1000) [Opening Helldiver shift, line](https://www.everand.com/book/769546524/Red-Rising)
* **Primary** · lift bottom → lift exit · Keep the lift displacement local to Lykos. (metres = 6000) [Opening Helldiver shift, lift](https://www.everand.com/book/769546524/Red-Rising)

### Remembrance of Earth's Past

Bind distances to the measured phase. Keep estimated date labels and ship time apart.

* **Primary** · Sol → DX3906 · The AI reports the distance from Sol, and the crossing has a ship clock. (lightYears = 286.5, shipHours = 52) [Death’s End, Part VI, Our Star, AI responses](https://www.shubang.net/book/165_4354.html)
* **Primary** · DX3906 rim → Planet Blue · The sublight leg has its own duration and distance. (AU = 60, days = 8) [Our Star, planetary approach](https://www.shubang.net/book/165_4354.html)

### The Rifters Trilogy

Keep Pacific and Atlantic sections independent. Check distances in the text before applying the Pacific scale.

* **Primary** · surface → Beebe · Three kilometres of water above the station. (km = 3) [Starfish PDF p. 16](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Starfish.pdf)
* **Primary** · Axial Volcano → Channer Vent · The reported position is approximate. (kmApprox = 40) [Starfish PDF p. 45](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Starfish.pdf)
* **Primary** · Juan de Fuca Ridge (Beebe Site) → Vancouver Island · The speaker estimates a minimum to the island. Use cartographic points as proxies only. (minimumKm = 300) [Starfish PDF p. 194, dialogue with Mike](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Starfish.pdf)
* **Primary** · offshore station → coastal arrival · A reported open-ocean crossing is distinct from the direction to a particular island. (km = 300) [Maelstrom PDF p. 39, survivor](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Maelstrom.pdf)
* **Primary** · inland position → Scanlon location · The coast is fifteen kilometres back. A second figure points northeast toward Scanlon. (km = 300) [Maelstrom PDF p. 57, coast behind Clarke](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Maelstrom.pdf)
* **Primary** · Atlantis → Impossible Lake · The separation is twenty kilometres. The parsec comparison is figurative. (km = 20) [Behemoth PDF p. 37, Zombie](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Behemoth.pdf)

## Reproducible passage search

The [manifest](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) leads to 35 sheets under the nineteen titles. The paired index supplies exact pointers for candidate metadata fields. Check each against the edition before drafting an edge. For example a foot can be anatomy, a season can belong to narration and a league can be political. No incidence counts below measure the frequency of journeys.

The three electronic editions add 3,069 lexical hits including front matter. The sidecar records file hashes, six patterns and individual page, line and column positions. Reproduce with the stated Poppler extraction and confirm the page visually before assigning a relation.

| Electronic witness | PDF pages searched | Pages with candidates |
| --- | ---: | ---: |
| [Watts, Starfish, Nebraska-hosted Feedbooks PDF](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Starfish.pdf) | 241 | 207 |
| [Watts, Maelstrom, Nebraska-hosted Feedbooks PDF](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Maelstrom.pdf) | 271 | 219 |
| [Watts, Behemoth, Nebraska-hosted Feedbooks PDF](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Behemoth.pdf) | 350 | 299 |

A complete text review would also resolve implicit journeys, time not spent moving, multiple narrators and unstated endpoints. The [map audit](map-audit.md) reports which constraints have enough evidence for a numerical check.
