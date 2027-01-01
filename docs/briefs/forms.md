# The forms

Read [the museum plate](README.md) first. It says what every plate is made of: a base, layers, depth and a print. This page says what those four are on each form, and where each form goes wrong.

All plates stand on one grid of **1400 × 960** units. Keep 16 units clear inside the border. [The handoff](../handoff.md#first-the-museum-plate-on-treasure-island) lists what the judges still find hard to read. The helpers are in [the drawing kit](../kit.md), the fields in [the map specifications](../maps.md), the palettes in [the styles](../styles.md).

## Four tiers, in this order

A new set is made from the first tier to the last. To repair a published set, follow [step 5](../algorithm.md#5--draw).

| Tier | `tier` | What it holds | Forms |
| --- | --- | --- | --- |
| 1 | `timeline` | When everything happens, where, and to whom. It leads for every work with four events or more | [Timeline](#timeline) |
| 2 | `atlas` | Where everything is | [Map](#map), [city map](#city-map), [star chart](#star-chart), [cutaway](#cutaway), [phases](#phases) |
| 3 | `relations` | Who belongs to whom, and how that changes | [Family tree and relations](#family-tree) |
| 4 | `structure` | How a thing in the book works: a rule of magic, an order of ranks, a crew, a calendar, the hands an object passes through | [Board](#board) |

**Nothing speculative is drawn.** Doubts, riddles, `epistemic_threads` and `hypotheses` stay in `sources/<group>/structures.json`. The tier `"speculative"` does not exist.

---

## What all plates of a book share

### One ground

All the maps, plans and cutaways of a book are pictures of one ground. A reader opens them side by side, so a town that lies north on one and beside the lake on the other makes both worthless.

**Every view says what its plate means,** in `axes`:

| Plate | `across` (left to right) | `down` |
| --- | --- | --- |
| Map or plan, north at the top | `E` | `S` |
| Section from west to east, seen from the south | `E` | `depth` |
| The same section seen from the north | `W` | `depth` |
| Decks on a moving ship, with no fixed heading | `none`, with `why` | `depth` |
| No direction at all, as on a chart of the stars | `none`, with `why` | `none` |

`none` is for plates that have no direction, not for those that got it wrong: it is refused when more than a third of the places also stand on a plan. A section also names in `says` the caption that tells the reader at rest which way it is cut and which way one looks. Places in a frame of their own go into `insets` with their own `across` and `down`.

**The ground is laid once,** in `tools/generators/<group>/ground.json`: for each world, `at` gives every shared place its `[east, north]`, and `basis` says what the book fixes and what is estimated. Start it from a plan that stands (`check-ground.js --group G --draft PLAN`), hold it against the book (`--ground`), and draw from it: `onPlan` and `onSection` in [`tools/kit/ground.js`](../kit.md#groundjs) turn it into points of the plate. A generator that types its own places will drift.

**The plan leads.** On a plan both directions can be checked, on a section only one. Where they disagree, the section is drawn again. If the plan is wrong, the ground is mended and both are.

**Lengths too.** The one scale bar is `geography.scale`, never two strokes and a number, because then `check-ground.js` can hold it against the distances in `bearings`. If the book’s distances fit no single scale, draw no bar and say so on the plate.

**A guess looks like one.** A place that no record places stands under `estimates`. The note names what is a guess: “unnamed lanes are estimated” is false when most of the named places are.

### One base

The ground says where the places are. The base says what lies there. For each world it is one file, `tools/generators/<group>/base/<world>.json`, and holds only what somebody measured or had to decide, each with its `basis`:

- the coast, the lakes and the courses of the named rivers;
- spot heights, and the lines of the ridges, valleys and cliffs;
- soundings and the edge of the shoals;
- what covers the ground: rock, wood, marsh, sand, tilled land;
- roads, walls and built ground.

**Everything else is computed from it:** the model of heights, and from that the shading, the contours, the small streams, the lines of equal depth, the slope and the edge of each wood. Then a hill has the same height and the same flank on the map, on the enlarged plan and in the section. The ground line of a section is cut from the model along its line, and is never drawn by eye.

- A real place takes its heights and coast from a survey in the public domain, named in `basis`.
- An invented place is modelled the way land forms. Water runs downhill and joins, valleys widen toward the sea, coasts are steep where the ridges meet them and low where the rivers do. Then the book corrects it: what the text calls steep, bare, wooded or in sight of something is so on the model.
- A building or a ship has a base as well: one table of levels, lengths and thicknesses in the measure of the book, with the source of each number. Every section, plan and inset of it reads that table.
- A change to the base changes every plate that uses it. They are all looked at again.

Read the units before joining a survey to the book. On Stevenson’s chart the three-mile bar gives a length slightly greater than the narrator’s nine miles. The chart does not give the unit of the soundings. The book puts Spy-glass three to four hundred feet *above the other hills*. Keep the readings apart. Let the shore, the figures in the channels and the relative rise of the hill survive, and say where the estimate of absolute height came from.

A place can have two quite different sizes on paper. The stockade and landing nearly meet at the scale of the island. Use the same distance in the enlarged view. If a line ends on a part in the plan, check it against that plan, even if the journey visits the part in section. Follow every route across the cut, especially a turn at a ladder or the change from wading to walking.

### One clock

A ruler is a promise that equal lengths are equal times. Few books keep it from end to end: most have a stretch with dates, a stretch told in days, and a stretch where only the order is known. So the ruler changes with the book. It measures each stretch as finely as the book does, and shows where one ends and the next begins.

- **Say what is measured.** Each era in `chronology.json` has a `clock`: `years`, `days`, `hours`, or `order`. The view gives `axis_title`, the same in plain words, and the generator passes it on as `geography.axis.measures`, which prints it in the key at rest: “Days of the journey”, or “In order, not to scale”.
- **`order` is what is left over, never the safe choice.** Where most scenes of an era carry a day or a date in `calendar_date`, the era is measured in days or hours. A plate that prints “Day 2” over a ruler without days has thrown away what the book knows. An era in which the clock changes is split there.
- **Between two stated times.** A book seldom gives the hour of every scene. Fix those it gives: a named hour, dawn, noon, sunset. The scenes between two fixed ones keep their order and stand at even steps. The sources say of each scene whether its time is told or lies between, the second kind has a lighter stroke, and the key says what that means. It is an estimate and looks like one.
- **One scale, or say so.** Eras with the same clock have the same length for a day. A stretch with another clock has its own scale, printed under its name, and the change is drawn as a break in the ruler. Share out the width by the number of scenes and not by the number of parts.
- **No length without a measure.** Where the clock is `order`, no gap and no bar says how long anything took. Give the span its `duration` in words, and call the bars in the key what they are, with `key_labels.span`.
- **A tick is a fact.** Every mark on the ruler stands in `axis_marks` of the view with `refs`. A year typed into a generator is a year nobody checked. Do not turn a chapter number or the order of volumes into years. The days between two proved dates may be counted by the calendar.
- **One happening, one time.** A milestone at rest stands among the scenes it `covers`.

`node tools/check-clock.js --sheet <sheet>` holds the plate to this.

### Layers over the base

<a id="layers"></a>

The base is what is there before anybody arrives. Everything that happens lies in a layer above it, and all layers are off at rest.

- **Phenomena** are `geography.overlays[]`: a current, a tide, a front, a border, a barrier, a line of sight, a fault. `kind` is one of `current`, `barrier`, `fault`, `front`, `zone`, `route` or `annotation`, and each has an `id`, a `label` and a `note`. An overlay is a claim like any other: give its edge a place that the book names, or leave the edge open.
- **Journeys** are `books[].routes`. The first of a volume is the whole way of the one who carries it, unbroken. Then come the others, one route each, and `character_groups` for those who travel together. Never cut one person’s way into parts, and never bundle strangers. `passages.json` leads each leg along the roads, stairs and coasts that are drawn, and marks a gap in the telling with `break`.
- **Sets** open several layers at once, because together they tell something: the first day ashore, the treasure and its bearings, the siege from both sides. The view lists them in `plate.sets`. A set has a name a reader understands and no more than about five layers.
- **A layer answers a question of its own.** Two layers in one set are a switch and not a choice. Before the view is settled, go through the sources for what this plate could carry: the tide, the light, who holds the thing that everybody wants, who holds the ground, who knows what. Take each that changes how the base is read, and leave the rest.
- The same layer has the same `id`, colour and line on every plate of the book, so that it can be followed from the timeline to the map and into the building.
- Two layers that will be on together must stay apart in black ink too: give each its own line or hatching, not only its own colour.

Open the named set by its address. Turn a member off and reopen the address the reader gives back. Then try the other pane. Inspect the marks in ink, both at rest and at the scale of the print. A second layer can hide a sounding or turn a hidden edge into the apparent course of a traveller.

Follow the line with a finger, including its first and last yards. Two true stops can still give a false journey. If the traveller leaves the drawing and comes back, keep both visits on one route and break the stroke between them. Do the same in the tour and in any layer tracing the action. Measure a named course between the stops that bound it. The walk north-west begins at the halt, well after the hunters land. Check the fall of the ground along it too. Measure a voyage round the coast along the bends of the line. If the chart and the distance in the book differ, give both figures and say where the course is uncertain.

---

## Tier 1

### Timeline

A chart of time that can be measured, drawn like the charts of Priestley, Minard and Marey. Time runs from left to right.

**Base.** The ruler with its true calendar: years, months, days or hours, with a fine line carried through the whole plate at the main divisions. The lanes: the places of the story, in the order in which they lie on the ground, or the lives, the volumes or the parties. Then whatever the sky and the season give and research has proved: day and night, the moon, the tide, winter. These are quiet tones and hairlines behind everything else. On a ruler of days every night is one tone through all the lanes. If the book gives no hour for sunrise and sunset, estimate them and say so on the plate. A tide is a short mark where the book tells of ebb or flood, never a curve worked out from a table.

**Layers.** Each person as one line that moves from lane to lane as they travel, and meets the others where they meet. What leads to what. How long things last. Who knows what, and since when. The hands an object passes through.

**Depth.**

| From | What can be read |
| --- | --- |
| 1 | The shape of the whole story: the lanes, the great turns by name, and one fine stroke for every event there is, so that the rush and the silence of the telling can be seen |
| about 1.6 | The chapters and arcs by name, and the lesser spans |
| about 2.8 | Every scene with its date or hour, its place and who is there |

**Views.** Offer the axes that show something, in `geography.dynamic.projections`: `story` (time by world or track), `theaters` (time by place), `characters` (time by life), `volumes`, `reading-2d` (time by the order of telling), `dual` or `curve-2d` (two clocks). Lead with places when the story moves, with lives when it spans generations, and with the order of telling when the book is told out of order.

**The height of a lane is what its scenes need.** A lane with scenes in one stretch only is no higher than a lane that runs the whole length. Where it has nothing to tell, it is a hairline on white paper. A tint means something, such as night, a season or a side. It is never laid on every second lane for looks, and its edge never runs through a heading.

**Names lie level at every depth.** Set a close run of scenes as a staircase: each name on a row of its own, joined to its stroke by an upright hairline, the outermost name on the outermost stroke. Nobody reads thirty names with their head on one side. What appears at a step has at least 11 units once it is enlarged, so 6.9 at 1.6 and 4 at 2.8. If the names do not fit, plan one more step of `depth`. Never make them smaller.

**Two accounts of one instant.** Carry the same vertical through both accounts. Fix those two positions before fitting the other labels. At close range repeat the letter and the same action at each end. The news that Jim has gone ashore reaches the doctor before he scouts the stockade. Keep the two actions distinct. Stop the ruling above any key whose entries have no dates. Keep the chapter of the action on the ruler. A later chapter may supply the name of a man in that scene.

**Every located event names its places.** Carry all `place_ids[]` of its scene in `scenes.json` through `tools/kit/source.js`, so that the map beside it lights up. If a scene has no place, say why in `no_place`. A place that is only named goes under `other_places`. Never give a reflection or an appendix a pin.

**Craft.** The ruler and the lines carry the plate, and boxes do not. A lane is a pair of hairlines or a quiet tone, not a coloured ribbon. A connection is a thin line that is lighter than the names. Signs are few, small and drawn with the pen: a stroke, a ring, a cross. Names stand on the paper without a halo, in one family of type with clear steps of size.

**Build with** [`timelineSheet`](../kit.md#sheetstimelinejs).

**Goes wrong as:** rounded tracks and pastel ribbons, like the plan of an underground line; bars with caps, like the plan of a project; a ruler with no dates; one summer drawn longer than ten years without a word; names of days over a ruler that measures none; a column of equal width for every part of the book; scenes lettered on their side; a lane whose height or tint means nothing; a plate at rest that is empty, or so full that nothing leads; dates that run against the axis; lines through names.

---

## Tier 2

At rest every plate of this tier shows only what is there. No way of a person, no scene, no figure acting, no caption of an event, and no part that belongs to one journey (`K.belongs`).

### Map

**Use it** when land, sea, roads and distances shape the work (`chart: "land"`). Draw it as a survey office would.

**Base.** Relief from the model of heights, lit from the north-west, with contours or hachures over it. Water as it runs. The sea floor as far as it is known: shallows, lines of equal depth, soundings. Cover shown by tone and fine texture with a natural edge. Roads and settlements in the size they have. The frame carries the grid, the scale and north.

**Layers.** Journeys, parties, fronts, currents, borders, what can be seen from where, weather.

**Depth.**

| From | What can be read |
| --- | --- |
| 1 | The mass of the land: ranges, valleys, coast, main rivers, the great names |
| 2 to 3 | Contours with their heights, side valleys, paths, soundings, the edges of the woods, every named place |
| 6 and more | Single buildings, springs, cliffs, rocks awash, fords, spot heights, small names. The coast and the rivers gain bends that were not there before |

**Real ground.** Take the coast and rivers from Natural Earth or a better public survey with `tools/kit/map.js` (`flat`, `conic`, `polar`, `globe`), heights from a public elevation model, and towns from the gazetteer positions in `real_geo` of the sources. Never type them into a generator.

**Invented ground.** Positions come from [the ground](#one-ground), everything else from [the base](#one-base). Turn travel times into distances with one stated pace and compare them. Find a real landscape of the same rock, climate and size, look at how it was surveyed, and name it under `references`. If the book never says where north is, draw no compass and no scale bar, and say why in the `note`.

**Test a sighting from the observer.** Put dividers between the two marks on the proof. A flag seen less than a quarter of a mile ahead puts a limit on the observer’s position. When a distance by boat disagrees with the chart, give the narrated run and the measured track together. Keep a compass bearing distinct from the direction to a summit chosen to represent a hill.

**The land leads.** An island fills at least four fifths of the height or of the width inside the frame. Titles, tables and the section take the water that is left.

**Lettering over relief.** The hachures stop at the letters and not at a box round them: a blank with a straight edge looks like a clearing. A name that first appears at a closer step leaves no gap before it is there.

**Zoom first, split last.** A second map earns its place when it changes the kind of picture: a street plan at four times the scale or more, a cutaway, another age of the land, or one settlement that holds more than two fifths of the main journey at twelve places or more. A map of a region takes its coast and its base from the parent. A small area at a larger scale, another world or a dream goes into a framed inset (`panels`), never into the open sea.

**Sizes.** Countries and seas 18 to 30 units; ranges, rivers and regions 12 to 18, set along the thing they name; primary names 15 and more; nothing at rest under 11.

**Goes wrong as:** rows of little mountains and little trees; one patch of every kind of country on a small island; hills that no water has touched; a coast like the edge of a biscuit; a glow or rings round the shore; blank ground between the names; ships, monsters and a large compass to fill the sea; an unmarked guess; a way straight across a bay.

### City map

**Use it** when streets, gates, bridges and walking distances govern the story (`survey: true`, `layout: "urban"`). The measure is Nolli’s plan of Rome: the built ground is dark, and streets, courts and great rooms are light and can be walked through.

- **Base.** The river, the walls and gates, the main streets, then the blocks. Fixed by the book first, grown with [`citySheet`](../kit.md#sheetscityjs) afterwards, on ground that has slopes. Say which streets are invented.
- **Layers.** Journeys through the gates and over the bridges, quarters and their lords, a fire, a siege, day and night.
- **Depth.** Quarters and the great buildings; then blocks, streets and squares by name; then single houses, courts, stairs, wells and the plans of the great rooms.
- No tool sees a way that goes through a wall on a plan without a coast. Follow each journey by eye.

**Goes wrong as:** the same bent grid everywhere; streets that end at a river without a bridge; walls without a gate where a road enters; roofs drawn as toys.

### Star chart

**Use it** for travel between worlds and stations (`chart: "stars"`), drawn like a plate of a printed star atlas: magnitudes by the size of a disc, orbits as true ellipses to a stated scale, a grid that can be read.

- **Base.** Bodies, orbits, belts, lanes and the grid. No glow and no painted nebula where the book has none.
- **Layers.** Voyages, borders, gates, what light has already arrived.
- **Depth.** Systems; then worlds with their orbits and periods; then moons, stations and landing places.

### Cutaway

**Use it** for a building, a ship, a mine, a tower or a mountain that is lived in (`chart: "elevation"`). It is a **measured section**: a formal drawing that a shipwright or an architect could build from, as far as the book lets us know the thing. It is no doll’s house with the front off.

**Choose the line first.** A section can show only what lies along one line. Lay a ruler on the plan of the same places and choose the line that passes through the most of what matters. Then `across` is that way, and the places stand on the plate in the order in which the line meets them.

- What lies off the line has three honest places: behind the cut, drawn thinner; in an inset; or not on this plate. It never moves along the line to fill a gap.
- When no line will do, because the places lie all around, a cutaway is the wrong form. Draw the plan, or cut one building.
- `even` in `onSection` gives a crowded stretch more room. It changes distances and never the order, and the plate then says that it is not to scale.

**Base.** One true scale for everything, from the [table of measures](#one-base).

| What | How it is drawn |
| --- | --- |
| Cut through: walls, hull, decks, vaults, rock, earth | The heaviest line, and the body filled dark or hatched after its material |
| Beyond the cut: doors, stairs, far walls, rigging | Medium and thin lines, lighter with distance |
| Known to be there but hidden | Thin broken line |
| Assumed, because no record gives it | Thin outline with no material, and the word “assumed” in the key |
| Ground | The profile cut from the model of heights, with its soil and rock |
| Around it | A datum with levels, a scale bar, the main measures, a small plan with the line A–A′, and rooms named or numbered to a key |

The paper behind the drawing is plain. The sky is empty paper, and the sea is a waterline with a quiet tone below it.

**Layers.** Who is where and how they move. What happened in which room. Air, water, fire, smoke, light. Stores and arms. The building before and after.

**Depth.**

| From | What can be read |
| --- | --- |
| 1 | The mass in its true proportion, the cut, the levels and the main rooms |
| 2 to 3 | How it is built: frames, beams, courses of stone, treads, doors, the furniture the book names, all to scale |
| 6 and more | Joints, ironwork, ropes and blocks, tools, the numbers of every measure |

**One thing is drawn one way at one distance.** A fence that is pickets on two sides and a bar on the other two reads as two fences. If the pickets are too fine at rest, all four sides are a line.

**Register the views on paper.** Print a few of the same station numbers on the plan and on the body sections. Put a ruler across them on the proof. A mark that first appears at 6× will be missing from A1. Check the ends of a journey in each view, especially where a traveller moves out of the plane of the cut.

**Real things.** Before the first line, find how such a thing was really built: the draught of a ship of that tonnage and year, the survey of a house of that kind. Its sizes go into the sources through `look.py ask`, with where they come from. Then every object is drawn from its measures. A chair is as high as a chair, and a door lets a person through.

**Trace the set in ink.** Start at the object and follow each leader back to the name. Try the figure again with both layers present. A clear dimension on the bare plan can disappear under a firing sector. A leader to a hearth can look like a support when it crosses the cut timber.

**A cutaway needs no story captions.** The journeys and layers tell what happened. If it has one, the caption stands within 120 units of its place or has a leader.

**Build with** [`cutawaySheet`](../kit.md#sheetscutawayjs), `tools/kit/ground.js` and the pens of `tools/kit/paths.js`. The plate may weigh 320 KiB.

**Goes wrong as:** one outline round everything; flat brown earth; furniture as signs, a bed the size of a gun; empty rooms with a name in them; stairs like a saw; a sky with clouds or stains; battlements, pines and pointed windows put in for mood; a thing in the wrong order along the cut; no word of which way it is cut.

### Phases

**Use it** when one place changes over three to six dated stages, such as a siege or a flood (`chart: "land"`, `phases`). Repeat one base in every window with [`phasesSheet`](../kit.md#sheetsphasesjs) and draw only what changes. What is lost stays lost. Sides differ by line and hatching as well as colour. The measure is the plate of a military atlas.

---

## Tier 3

### Family tree and relations

<a id="family-tree"></a>

| Form | `form` | When | Floor |
| --- | --- | --- | --- |
| Pedigree | `"genealogy"`, or with `:bands`, `:facing`, `:fan` | Descent, marriage, adoption or succession drives the work | At least 60% of the ties pass on life or self (`tools/review/lineage.js`) |
| Relations | `"relations"`, `"genealogy:relations"`, `"diagram:board"` | Oaths, patronage, faction, office, rivalry, and how they change | None |

The measure is the engraved pedigree. The names do the work, the lines are thin and exact, and the order of the generations can be seen from across the room.

- **Base.** The people in their generations or parties, and descent and marriage. A name stands on the paper. A box round it has to mean something, such as a ruler or one who carries the book.
- **Layers.** Each kind of tie that is not blood: oath, debt, love, service, killing. How the party stands in each volume.
- **Depth.** The houses and the main names; then dates, titles and masks; then the ground for every tie.
- Use `kind: "group"` for a crew or party at standard 4. Keep a captain’s reckoning in his name. Check arrowheads with all the ties of the set present, including in ink.
- **A heading claims everybody below it.** A reader takes a wide heading at the top for the name of the whole column, down to the foot of the plate. Show how far a party reaches with a bracket, a hairline or a quiet ground, or set its name among its own people. Nobody stands under the heading of another side, and whoever belongs to no party stands where no heading reaches.
- Order generations from top to bottom, or group by faction. Put linked people side by side; aim at less than one crossing for ten people. Couples share one mark (`unions`). A person has one place, and other names stand there too (`forms`, `capsule`).
- The ties between bands can be seen at zoom 1, and more than half of all ties can.
- `certainty` follows the sources: `canonical`, `inferred`, `disputed`, `false-belief`.

**Goes wrong as:** an organisation chart with cards and shadows; bands that hang apart because their ties are hidden; lines through names; a rebel under the heading of the loyal; one person on two cards; a company of friends called a family.

---

## Tier 4

### Board

**Use it** for a thing in the book that has an order of its own: the rules of a magic and what they cost, ranks and who holds them, a crew of eight or more with its losses, a calendar, five realms or more in their stated relation, the hands through which a sword passes, each with its chapter. The measure is the scientific plate, on which position always means something.

- **Base.** The order itself: the grid, the ring, the ladder, the sequence.
- **Layers.** Who holds what in which volume, one case followed through, exceptions.
- **Depth.** The order; then every member by name; then the evidence and the numbers.
- Give every mark a place that means something, and put equals in an equal grid. A circle is for something that returns.
- At most twelve words on a card, and the rest in its `note`. Colours by name (`red`, `teal`, `ink` …) and only with `means` in the key.
- Follow an order with a tour in `books[].routes`.
- Build with [`boardSheet`](../kit.md#sheetsboardjs) and [`tools/kit/board.js`](../kit.md#boardjs).

**Goes wrong as:** a slide with boxes and arrows; prose in cards; a wheel where nothing turns; colour without a key; a board of theories.
