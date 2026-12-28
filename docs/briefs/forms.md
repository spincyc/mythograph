# The forms, and how to make each one well

Read [How to draw a work](README.md) first. This page says what each form is for, how big things should be, what the data looks like, and how it usually goes wrong. [The drawing kit](../kit.md) documents the procedural helpers and traps; [Map specifications](../maps.md) lists every field.

## Which form

The brief names the form. This table shows why, in case the brief has to change.

| The book turns on… | Form | Open these |
| --- | --- | --- |
| Where people go, over real or invented ground | [Map](#map) | `treasure-island`, `tain` |
| A city you could walk | [City map](#city-map) | `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon` |
| How one place changes under attack, hour by hour or week by week | [Phases](#phases) | `chickamauga-land` |
| What is above, below, inside or behind: a house, ship, tower, hill, underworld | [Cutaway](#cutaway) | `beowulf`, `yggdrasil`, `xibalba`, `necromancers`, `piranesi` |
| Who is whose child, wife, heir, copy or murderer | [Family tree](#family-tree) | `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy` |
| Travel between worlds or stars | [Star chart](#star-chart) | `dune-imperium`, `sun-eater` |
| When things happen, and the order in which we are told | [Timeline](#timeline) | no model yet: start from [`timelineSheet`](../kit.md#sheetstimelinejs) |
| Things passing from hand to hand, tales inside tales, a pattern the author built on purpose | [Board](#board) | `examples/board/` |

Learn the arrangement from these sheets, not the size of the type: nearly all were drawn before type had to be 11. [The craft guide](README.md#what-good-looks-like) says what else is wrong with the main ones. The older timelines are the weakest. They show how to bend time to a book, and the table under [Timeline](#timeline) names them for that. But their links run through words and their events cannot be read at rest.

Choose one form and do it well. A second sheet for the same work is worth making only when it answers a different question just as strongly. A timeline is the form most often chosen for want of an idea. Use one only when the shape of time is the point.

A sheet has one form. Its panels can differ in scale and subject, as the seven scenes of `necromancers` do, but not in form. A strip of road or a column of latitudes inside a cutaway is drawn as part of a scene. When a work needs a real map and a cutaway, make two sheets.

All sheets share one grid: **1400 wide, 960 high, origin at the top left**. Keep 14 units clear at each edge for the frame. Type is measured in the same units. At whole-sheet view on a desktop, 11 is the smallest size that can still be read.

## Map

**Use it** when the order of places and the ground between them shape the story. **Do not use it** for a book that names four towns and never travels. Draw the house or the family instead.

**Compose.** Let the land fill the sheet. Crop it so that the main journey runs along the longest diagonal. The kit’s `flat` and `conic` maps are always north-up, and `geography.compass` always draws north at the top (it cannot be rotated); only `polar` can be turned, with `up`, paired with `"polar": true` for a polar graticule rosette. An invented land with no compass in the book needs none on the sheet: leave out the compass and the scale bar, and say why in the note. Put the title box and the compass in the sea or an empty corner, never over land that matters. Leave `"survey": true` off maps of countries or worlds, since it makes the library classify the sheet as an Urban Survey. If two areas need different scales, divide the sheet with `panels` (separator positions, such as `"panels": {"x": [933]}`), project each area into its own box with the kit’s `map.js`, give each box its own scale bar as text, and say “Scales differ” under the title. Mark a place that lies off the sheet with a small arrow and its name at the edge, toward it. Panel lines always run the full width or height of the sheet, so plan insets as whole columns or rows. A route that jumps from one panel to another needs a passage with `break`. For a large area use the kit’s `conic` or `polar` projection, never longitude and latitude as a flat grid. To show a quantity along a road, as Minard did for Napoleon’s army, draw it with `ribbon(points, from, to)` from the kit: a band whose width changes along its length. Let the country fade or run off the edge where the book stops knowing it. Remember that static library plates do not draw `books[].routes`: put key roads, rails or sea lanes in `land.roads` if they belong on the resting plate, and keep plain land plates under 48 KiB (128 KiB when `geography.structures` or `geography.lines` are present — see [Limits and traps](../kit.md#limits-and-traps)).

**Sizes.**

| Thing | Size |
| --- | --- |
| Name of a country or sea | 18 to 30 |
| Region, range, river | 12 to 18, with `angle` following the thing |
| Main places | `major: true`, 3 to 8 of them |
| Other places | 12 to 40 |
| Small places for a closer look | in `details`, with `minZoom` 1.5 to 2.5 |
| Regions for the menu | 4 to 8, each framing one part of the story |
| Title box | about 320 × 160, at least 30 clear of any label |

**Real ground.** Never draw a real coast from memory. Use `map.js` in [the kit](../kit.md): it takes longitude and latitude, projects them, gives a true scale bar and prepares a public coast. Place towns by coordinates from a gazetteer, and cite it. Show the old names the book uses.

**Invented ground.** Write down every statement of direction, distance and travelling time in the book, and place things so that all of them hold. Add a test for them. Then give the land a reason: rivers run from hills to the sea, roads go round mountains, towns stand at crossings and harbours. Everything you made up is an `estimate`, and the note says so.

**Zoom first, split last.** Never split a world map into separate continent- or region-scale `land` sheets when the theater already zooms inside `<= 4×` on the collection’s parent map: the reader zooms smoothly to `44×` with 3-tier vector LOD, and `relief-hd` renders natively at `4×` (`5600 × 3840`). Refine `places.regions`, `places.details`, and `minZoom` tiers on the world map instead. Add a second geographic sheet **only** when it crosses one of five qualitative thresholds that camera zoom cannot solve:

1. **Urban street plan (4 times the scale of the map or more, `survey: true`):** Streets, walls, canals, quarters, and foot-travel geography.
2. **Projection change (`elevation` cutaway):** Vertical interior or cross-sectional space.
3. **Distinct epoch or sunk landmass:** A coastline that physically cannot coexist on the parent world plate.
4. **A story that stays in one town:** When one settlement holds over 40% of the protagonist’s stops in a volume, in 12 or more distinct places, draw its plan at 4 times the scale of the map or more. On the map those stops lie on one dot.
5. **True raster/polygon ceiling (`> 6×` zoom):** A small bay, island, or fortress precinct whose parent polygon lacks geometric resolution for individual approaches or siege lines.

**Coastline inheritance and biome shape.** Any justified sub-regional `land` map must crop and affine-project verified coordinates from its parent `land.json` rather than redrawing coastlines freehand. Never wrap a sparse 20–30-point ellipse in `smooth` and `rough` to fabricate a 200-vertex floating coastline, and never build `land.forests` or `land.deserts` from 4-point axis-aligned rectangles.

**Journeys.** Lead every volume with **one continuous protagonist route** (`routes[0]`) tracing their complete arc across the sheet, followed by individual single-character routes for each major companion or antagonist whose path diverges. Never split a protagonist’s journey into partial chapter-chunk sub-routes (“Act I”, “Part II”, “Early travels”), and never bundle characters who travel separately into one grab-bag route. Name each route for the traveller (“Jim Hawkins”, “Sir Able of the High Heart”). Give every leg a bend in `passages`, so that ships go round capes and riders use roads. When the book loses sight of someone, use a `break` with a plain reason. Do not invent the missing leg.

**Reference base map, dynamic character paths.** A base map (`land`, `city`, or `stars`) renders **only the geographic reference layer** at rest: coastlines, terrain, elevation, water, biomes, permanent roads, rails, sea lanes, walls, streets, permanent geographic or world features, settlements, landmarks, estimated places, place names, reference insets, compass rose, scale bar, title block, and a reference-only key. **Never** bake a character’s path, custody track, story-moment vignette, coin, rider, character figure, or story-event caption (`kind: "warning"`, chapter callout, or numbered event caption) onto the resting base plate, and never tag base-map geometry with route `owners` (`K.belongs`). Every character’s path (`books[].routes` and `passages.json`, plus `character_groups` when present) is added dynamically on top of the reference map in the reader, one character at a time or several together. Dedicated campaign forms — [a march with a measured column](#a-march-with-a-measured-column) and [phases](#phases) — and narrative [cutaways](#cutaway) (`elevation`) are separate forms and never replace a work’s clean reference base map.

**Other scales and other worlds.** Give a place of another world, or a street the map cannot show, a framed inset with its own ground and title. Never stand it in the sea of the map. A journey breaks at the frame.

**Variety.** Give each map of a set its own compass, title piece and sea marks. Use two marks at most.

### A march with a measured column

**Use it** when the text gives a number, such as the strength of an army, at 5 or more points along one route. The benchmark is Minard’s 1869 map of Napoleon’s march on Moscow. With fewer numbers, draw a journey.

**Compose.** Make the band as wide as the number, on one scale for every column of the sheet, and show that scale in the key. Draw it solid at the points the text gives and hatched between them. Never invent a number to fill a gap. Give the return its own tint. Write each number once, in figures, beside its place. Say so if the stages are not spaced by distance. Use the kit’s [`march`](../kit.md#sheetslandjs).

**Goes wrong** as: two columns on two scales; a smooth taper with no sign of what is known; a band that hides the towns.

**Goes wrong**, for any map, as: an egg-shaped island in the middle of an empty sea; an over-subdivided oval coast or 4-corner rectangular forests; a duplicate regional sheet for a theater already zoomable on the world map; a protagonist fractured into chapter-chunk sub-routes; unrelated travellers bundled into one route; mountains in a straight row; names scattered evenly; every place the same size; journeys as straight lines crossing the sea; a compass larger than the country.

```json
{ "chart": "land", "allEstimated": true, "compass": [1130, 790], "cartouche": [1130, 120],
  "note": "Drawn from Jim Hawkins’s words. …", "sources": ["https://www.gutenberg.org/…"] }
```

```json
{ "settlements": { "Stockade": { "at": [770, 650], "offset": [12, 2], "major": true, "kind": "fortress" } },
  "estimates": { "Off the eastern coast": [930, 716] },
  "titles": { "Spy-glass": [574, 426, 0, 19, "range"] },
  "regions": { "North Inlet and the cave": [560, 30, 380, 380] } }
```

```json
{ "title": "Treasure Island", "limits": "England and the voyage are off the sheet.", "sources": ["https://…"],
  "routes": [ { "name": "Jim, the first day", "time": "Ch. 13–15, 19", "refs": [0],
    "stops": ["Off the eastern coast", "Stockade"], "note": "Jim goes ashore with Silver’s men and …" } ] }
```

## City map

**Use it** when streets, distances on foot and districts matter: London, Petersburg, Dublin, an invented city with known quarters.

**Compose.** Set `"survey": true` and `"layout": "urban"`. Draw the river and the main streets first, because they carry the eye. A plan of a real city shows blocks around the streets the book uses and lets the rest fade out. Use an inset for the two or three streets where most of the story happens. Keep the city north-up whenever you use `geography.compass`, which always draws north at the top. If a long river or avenue calls for turning the plan, leave the compass out, draw a turned north arrow in `geography.structures` or `geography.lines`, and say so in the note.

**Invented cities** start with [`citySheet`](../kit.md#sheetscityjs). You give what the book fixes: the wall, the gates, the water, the main streets, the quarters and a few buildings, with a few points each. The kit grows the blocks between them. Take the fixed things from the text, one by one, and say in the note that the rest is conjecture. The aim is an engraved plan of the 17th or 18th century.

**Numbers.** 4 to 8 named streets, 4 to 8 quarters, 5 to 15 landmarks, 2 to 5 gates. Quarters differ in kind: tenements, workshops, estates, gardens, ruins. A name lies along its street or across its quarter. A plan of this kind may weigh 224 KiB in the library at `"standard": 3`.

**Journeys and layering.** A city base plan follows the same [reference-only base map rule](#map): the resting plate shows only streets, water, walls, gates, quarters, landmarks, and reference labels — never baked character paths, story-moment figures, or event captions. Dynamic character routes in `books[].routes` and `passages.json` go through gates and over bridges, never through a house or a wall. For a siege or battle that changes the town, make a separate [phases](#phases) sheet.

**Night.** For a city known by its lights, set `night`. The field goes dark and the lamps are lit points along the streets. Draw flames as lit points too. Do not make a new style for it.

**Real cities** come from open map data with its licence line, or from a dated public-domain map you cite. Use the street plan of the book’s own time. Say which streets no longer exist.

**Goes wrong** as: a grid of identical blocks, or one grid bent to fit the wall; streets that stop at a river with no bridge; a wall with no gate where the road meets it; the same density from the centre to the edge; a district name in each corner and nothing between; modern streets in an old book; forty addresses crowded into one corner at a scale chosen to fit one villa outside the town.

## Phases

**Use it** when one place changes in steps that the text dates: a siege, a battle, a fire, a flood. **Do not use it** when only one state is described. Draw that as a plan with captions.

**Compose.** Draw one base plan and repeat it 3 to 6 times, always at the same window. Each state has a title and a date, and shows only what is new in it. What was lost stays lost in the states after it. Use equal frames, or one large state with small ones below when one moment outweighs the rest. Give each side a colour and a second difference that survives in Ink. Number the marks through the whole sheet and explain each number in the caption of its frame. Start with [`phasesSheet`](../kit.md#sheetsphasesjs).

**Evidence.** Every line, attack, breach and loss needs a date, a place and a locator. An hour or a chapter can serve as the date. If the text does not say where a line ran, leave the line out and give the event a number. Say in the note which part of the plan is conjecture.

**Numbers.** 3 to 6 states, 2 to 5 marks in each, 2 or 3 sides. Captions of up to seven words. The names of streets and quarters appear once, in the first state or the large one.

**Benchmark.** The nearest published sheet is `chickamauga-land`, which shows one brook crossed twice. It has two states on one plan. No published sheet has all of this yet.

**Goes wrong** as: one frozen moment called a siege; a base plan that shifts between frames; arrows with no date; a front line nobody wrote about; a burnt quarter that is whole again in the next frame.

## Cutaway

**Use it** for a house, castle, ship, tower, mine, tomb, theatre or a whole layered world. It suits more books than any other form here, because a room with people in it tells more than a dot with a name.

**Compose.** Draw one building as large as the sheet allows, or up to eight tall scenes side by side. The ground line is the strongest horizontal. Put what is hidden below it or behind a wall, and open that wall. Give each important scene its own room, with the two or three objects that identify it and the people who are there. Let the sky be quiet. Light rooms against a darker outside read best.

**Numbers.** In the kit a person is 16 units tall at scale 1. Draw the main scenes at scale 1.2 to 1.6, so that people stand 19 to 26 units tall, and size everything else from them. Main walls have a `weight` of 2 to 2.6, inner lines 1 to 1.4, fine hatching 0.5 with `minZoom` 1.5. Use four or five quiet tints and one strong colour for the thing that matters. Four to eight rooms, scenes or levels is a good number. Two or three words name a room. Four to eight is a count of scenes: one large building may hold more rooms. When the book gives heights or depths (a mine shaft, a tower’s steps), fix one rule such as “1 unit = 1 metre”, keep every building on the sheet to it, draw a scale as part of the scene, and state the rule in the note.

**Illuminated-folio craft.** For mythic cosmologies, multi-realm worlds, dramatic landscapes, and atmospheric interiors, match the craft of `beowulf`, `yggdrasil`, and `xibalba` — all rendered by the same `elevation` engine: push the mechanical groundline off-canvas (`horizon: 958`) and paint full-bleed atmospheric skies, overlapping curved mountain or cloud ridges, and carved subterranean rock strata instead of stacking flat horizontal `strata` rectangles or dashed divider bars. Work in dark-ground chiaroscuro (deep indigo, slate, or umber backdrops with `shade()` and `hatch` facets) so lit halls, fires, waters, and spires illuminate the plate. Hold to **5–6 cohesive pigment families** instead of dozens of ad-hoc flat tints, and sculpt organic creatures, waves, and foliage with `smooth()` and `ribbon()` curves. **Never** ship copy-pasted triangular stick-creatures, lollipop circle-on-stick tree rows, sawtooth zigzag icicles, toy triangle-roof castles, or flat horizontal colour stripes.

**Make it** from `shapes.js` and `figures.js` in [the kit](../kit.md). Write one function for each scene. Keep the whole sheet under the 320 KiB elevation plate budget (aim under ~300 KiB for breathing room), which `review.js` and `tools/kit/write.js` report.

**Goes wrong** as: labelled empty boxes; flat clipart silhouettes (copy-pasted stick creatures, lollipop trees, sawtooth zigzags, stacked horizontal `strata` bars); furniture floating; people all in the same pose; horizontal bands named “Tier III”; a single protagonist split into partial sub-routes; decoration that comes from no page of the book; a building nobody could enter.

**At standard 3,** start with [`cutawaySheet`](../kit.md#sheetscutawayjs). Lay the ground, water and light with `scene.js`, and draw the people and creatures with `engraved`. Put each marker beside the thing that it names. Give each named person one sign from the book, and each creature its own pose. Write the names of the worlds with `worlds` when the sheet is not to scale.

```json
{ "chart": "elevation", "horizon": 735, "note": "…", "sources": ["…"],
  "structures": [ { "points": [[344, 735], [874, 735], [874, 926], [344, 926]], "kind": "foundation", "hatch": "cross" } ],
  "lines": [ { "kind": "deck", "weight": 2.4, "points": [[346, 578], [870, 578]] } ] }
```

Places, regions and journeys follow the same [single-character continuous route rule](#map) as maps: lead each volume with one unbroken protagonist route (`routes[0]`) through the rooms or worlds in story order, plus individual routes for major companions — never shatter one character’s journey into sub-routes.

## Family tree

**Use it** when blood, marriage, adoption, succession or mistaken parentage drives the story. **Do not use it** for a list of characters who are merely acquainted.

**Compose.** Time runs down. Put the couple the story depends on near the middle and as high as their generation allows. Order the families from left to right so that people who marry stand next to each other. Give each house, age or branch a `band` with a plain title. If one person has several names or bodies, use one column for them. Use two or three `annotations` (under 40 words) in gaps for what lines cannot say: the secret, the false belief, the thing the book never tells.

**Numbers.**

| Thing | Size |
| --- | --- |
| People | 25 to 50 on a new sheet (`"standard": 3`), about 40 at best. Older sheets hold up to 85 in smaller type. Under 20 is usually too thin to be worth a sheet. Split a larger cast by lineage, never by quarter of the page. |
| Rows | 72 to 80 apart, 110 where a couple’s line needs a label |
| Cards | about 34 high and 90 to 150 wide. Leave 16 between neighbours, 40 where a marriage sign sits between two. |
| Main people | `major: true`, 6 to 12 of them |
| Second line of a card (`epithet`) | two to four words that say who this is: “Leto’s father” |
| Colours | 4 to 8 houses |

For a new tree start with [`genealogySheet`](../kit.md#sheetsgenealogyjs). It lays out the cards and routes the lines, and you choose the composition, the main people and a few pins. Keep company, such as oaths and bonds, for focus.

There are three compositions. **Bands** suit a dynasty over many ages. **Facing** houses suit a feud, or two worlds joined by one marriage. A **fan** suits a book in which everyone matters for what they are to one person. Pick the one that says what the book says, and look at the other trees of the series first, so that yours is not the same again. Show at most seven kinds of tie. Give a reason for everyone you leave out.

Use `unions` for every couple with children, so that the children hang from one line. Use single `edges` for everything else, and lay rows out with `tree.js` in [the kit](../kit.md#treejs). Work out on paper which couple links which families before you place a card. Most crossings are decided there. Count them with `review.js`. Below one for every ten people is good.

The tree already supports oaths and fealty (`oath`), patronage (`patronage`), vows (`professed`), external ties (`bond`), and speculative or Wolfean transmission edges (`biological`, `reclone`, `memory-transfer`, `blood-imprint`, `doppelganger`, `counterpart`, `composite`, `possession`, `reincarnation`, `identity`, `substitution`, `time-loop`, `bootstrap`, `world-split`, `divine`, `creation`, `recursive-liaison`), plus `solid`/`size` hierarchy, multi-form `forms` (`{ name, kind, context }`), `capsule` grouping, and era-gated `dynamic.presets` — see [the genealogy cookbook](../kit.md#genealogy-primitives-cookbook) and [Map specifications](../maps.md#coordinates-and-geography). What the tree still has no line for are killings, curses, or purely plot-driven betrayals. When those are the point — as in a house where kin kill kin — draw the family as a [board](#board): a card for each person, plain links for descent and marriage, and red links for the killings, each with a note and a locator. Say in the sheet note that the board is a family tree.

**Zoom-1 cohesion and band geometry.** Keep every band or quadrant visibly linked to the main network at resting 1× zoom — never hide core cross-band narrative ties behind `minZoom > 1` so that lower quadrants appear visually severed. Vary band geometry to mirror the book’s actual houses, generations, or eras rather than repeating a cookie-cutter 2×2 rectangular box grid across works. Use `solid: true` and stepped `size` to distinguish anchor figures from minor cast, and add top-margin `vignettes` where emblem art clarifies houses or realms.

**Journeys and tours.** Every node auto-registers as a routable stop, and `books[].routes` drive the Explorer’s tour controls (numbering cards in narrative or lineage order). Give main characters or lineages substantive tours across the tree rather than leaving `routes` empty whenever the work has a narrative sequence to follow.

**Certainty.** Use `inferred` for what is only implied, `disputed` where the book or its readers disagree, `false-belief` for a parentage that characters believe and the book disproves. Say which in the note.

**Goes wrong** as: forty cards with a dozen links; severed lower quadrants whose cross-band links are hidden behind `minZoom > 1`; a cookie-cutter 2×2 rectangular box grid repeated across works; long lines running behind other people; a servant or friend added to fill a gap; titles instead of names; one person twice; a spoiler hidden in an epithet but missing from the links.

```json
{ "id": "anirul", "name": "Anirul Corrino", "epithet": "Shaddam’s wife", "house": "bene-gesserit", "at": [258, 186],
  "status": "canonical", "note": "Anirul bears Shaddam five daughters.", "locator": "Dune · Appendix IV", "refs": [0] }
{ "partners": ["shaddam_iv", "anirul"], "at": [205, 186], "kind": "marriage", "children": ["princess_irulan"], "busY": 226,
  "certainty": "canonical", "label": "Emperor and consort", "note": "Five daughters and no legal sons." }
```

## Star chart

**Use it** for travel between worlds. Space has no up or down, so the arrangement has to carry an idea: the centre that rules, the edge where ships are lost, the order of a voyage.

**Compose.** Put the worlds the story visits where the reader can follow the journey, and size them by how much happens there. Show a world as a drawn body when it has a character (ice, ocean, rings, ruined). Use an inset for a system or a ship. Keep the dark or pale ground quiet, with few stars.

**Numbers.** 12 to 40 places, 3 to 8 of them major. Up to 10 drawn bodies. Say in the note whether distances mean anything.

**Goes wrong** as: dots in a spiral; every system the same; a tangle of lanes; names invented to fill space.

```json
{ "chart": "stars", "allEstimated": true, "core": [640, 460],
  "orbits": [ { "center": [640, 460], "rx": 220, "ry": 140, "kind": "zone", "name": "Inner Rim" } ],
  "lanes": [ { "points": [[420, 460], [640, 460], [890, 380]], "kind": "hyperlane", "name": "Guild Route" } ],
  "bodies": [ { "at": [890, 380], "r": 18, "kind": "terrestrial", "tint": "#d9a65b", "name": "Arrakis" } ],
  "note": "Schematic arrangement; interstellar distances are not to scale.",
  "sources": ["Frank Herbert, Dune (Chilton, 1965), Appendix IV"] }
```

Put systems and worlds in `places.settlements` (matching route `stops` in `books[]`) and see [Coordinates and geography](../maps.md#coordinates-and-geography) for `arms`, `belts`, and body kinds.

## Timeline

**Use it** when the order of telling differs from the order of events, when a single day is the book, or when two clocks run at different speeds. **Do not use it** to list the plot.

Choose the kind by the shape of time in the book:

| Shape | `archetype` | Open |
| --- | --- | --- |
| Told out of order | `warp` with `mode: "narrative"`: the page across, the story down | `aeneid-timeline`, `broken-earth-timeline` |
| One day, or a few | `clock` | `ulysses-timeline`, `mrs-dalloway-timeline` |
| Time that runs at two speeds, or two eras that touch | `warp` with `mode: "dilation"` | `covenant-timeline`, `aegypt-timeline` |
| Time that repeats | `cycle` | `dark-timeline` |
| Several parties who part and meet | `braid` | `asoiaf-timeline` |
| A long history | `chronicle` | `middle-earth-timeline` |

**Numbers.** 25 to 45 events on a new sheet (`"standard": 3`), 60 at most. Type at rest is never under 11, so every event needs room for its words. Older sheets hold more in smaller type. 2 to 5 rows, 3 to 8 `major`. Event names of two to five words. At most 12 links, each of which shows something the reader would not see otherwise. Every event has a date or place in the story, a note, a locator and a source.

**Goes wrong** as: a row of dots with diagonal names; events spread evenly though the story crowds them; links everywhere; a scale in “steps”.

```json
{ "chart": "timeline", "archetype": "chronicle", "cartouche": [290, 36],
  "calendar": "Third Age years (Shire Reckoning)",
  "scale": { "unit": "year", "xLeft": 150, "xRight": 1350,
    "segments": [ { "id": "war", "t0": 3018, "t1": 3019, "weight": 3, "mode": "linear" } ] },
  "tracks": [ { "id": "ring", "label": "Ring-bearer", "yTop": 180, "yBottom": 420, "kind": "thread" } ],
  "events": [
    { "id": "bag-end", "name": "Leaving Bag End", "t": 3018.7, "track": "ring", "date": "23 Sept 3018",
      "major": true, "note": "Frodo sets out from Hobbiton at dusk.", "locator": "Book I, Ch. 3", "refs": [0] },
    { "id": "bree", "name": "The Prancing Pony", "t": 3018.75, "track": "ring", "date": "29 Sept 3018",
      "note": "Frodo meets Strider at Bree.", "locator": "Book I, Ch. 9", "refs": [0] }
  ],
  "links": [ { "from": "bag-end", "to": "bree", "kind": "causal", "label": "Pursuit by Black Riders",
    "note": "Nazgul track the Ring east from the Shire.", "locator": "Book I, Ch. 3–9", "refs": [0] } ],
  "chronology": { "basis": "Appendix B, The Tale of Years.", "uncertainty": "Exact hour of departure is not stated.", "refs": [0] },
  "note": "Major dates follow Appendix B.", "sources": ["J. R. R. Tolkien, The Lord of the Rings (1955), Appendix B"] }
```

For a new timeline start with [`timelineSheet`](../kit.md#sheetstimelinejs). It takes the facts from the sources and works out every position. Name one to three `lead` links, the ones the sheet is about, and it draws them heavy.

**A life that can be painted** does not need bands and a ruler. Draw the places of the book as one picture, as for a cutaway, and lay one line through them from the first event to the last. The line may turn and come back, and each event is a mark on it with its name beside it. Two ages can lie one above the other, or a journey home can climb out of a storm. Choose this when one person or one thing carries the story, and when you can draw the places it passes. Let two or three links rest on the picture. The others open on a click, tours run along the line, and addresses with `?event=` work as on every timeline. The kit takes the picture, the line and the place of each event: see [A timeline as a painting](../kit.md#a-timeline-as-a-painting). The model is `pirate-freedom-timeline`, a cycle.

**A series of many volumes** wants the convergence form: `braid` at standard 3. Take 12 to 16 threads, each a person or an army, and one knot for the climax of each volume. The threads run, meet, and part again round the name of the event. Set the volumes in the order of the story and give each its number in the order of reading. Put smaller events on their own thread as numbered marks. Leave out threads that meet nobody.

Every event auto-registers as a routable stop for `books[].routes` lifelines. See [Coordinates and geography](../maps.md#coordinates-and-geography) for `clock`, `warp`, `cycle`, `braid`, `spans`, and `synchronies`.

## Board

**Use it** for a picture that no other form can hold. The author built a pattern (ten days of ten tales). A thing passes from hand to hand. One voice contains another. Do not use it for anything that is really a place, a family or a date.

The program gives you plain marks (bands, cards, dots, links, rules, text, shapes) and refuses a board whose text does not fit, whose labels collide or whose lines run through cards. It gives you no composition. That is the brief’s job and yours.

**Compose.** Find the two directions that mean something, such as the order of the book across and the people down. Put every mark where both are true. Make the pattern visible before any word is read: squint, and it should still be there. Draw the thing itself when there is one: the letter as a page, the house as a house, the necklace as its stones. Anchor the plate in a world-native iconic motif using `shape` marks or `tools/kit/board.js` helpers (`correspondenceComb`, `nestedFrames`, `foldingInset`) rather than defaulting to stacked horizontal bands of rectangular boxes across sibling works. Use colour for one distinction only, and pair clickable marks with 3–5 curated `books[].routes` step-through tours rather than shipping empty `routes: []` when the board traces a sequence.

**Numbers.** 30 to 150 marks. At most 12 words on any card, and most marks with no words at all. Three sizes of type. One title box. A key only if there are more than three kinds of mark.

**Goes wrong** as: a slide of boxes and arrows; identical stacked rectangular bands repeated across works; empty `routes: []` on a sequential board; every box full of text; a wheel; a grid in which each cell says “Primary”; a legend longer than the picture.

### A cosmology

**Use it** when the order of the worlds, or what lets one reach another, is what the reader has to learn. It needs 5 realms or more that the text puts in relation, each with a locator. If the worlds stand above each other like floors, draw a [cutaway](#cutaway) such as `yggdrasil`.

**Compose.** Let the position say the relation: inside, above, opposite, joined. Draw rings only if one realm really contains the next. When later volumes change the order, show at least one such change, with its volume. The benchmark is the left half of `divine-comedy-cosmology`, where each circle lies in the one before. Leave out the table beside it.

**Goes wrong** as: a wheel for worlds that have no centre; a list of gods in boxes; a realm with no link.

### A roster

**Use it** for a company, crew or council whose members change. It needs 8 named members or more, and 3 or more changes that the text dates by volume or chapter: joined, promoted, left, dead.

**Compose.** One row for each member, in their squads or ranks, and one column for each volume. A bar runs from joining to leaving, and a sign at its end says how it ended. Leave a gap where the text is silent. The benchmark for the grouping is `moby-dick-hierarchy`, with its three mates and three harpooneers. Its many text boxes are not the model.

**Goes wrong** as: portraits without changes; a pyramid that shows rank and nothing else; a death with no locator.

**Write it.** A board is one `geography.json` with `"chart": "diagram"`, `"archetype": "board"`, a `subtitle`, `cartouche` (the centre of the title box), `sources` and a `spec`: a list of marks drawn in order. The marks are `grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape` and `key`, with optional `lens`, `hypothesis` and `when` fields paired with top-level `geography.hypotheses` and `geography.dynamic` for interactive layers. Their fields and a small complete example are in the [boards section of the map format](../maps.md#boards), and reusable mark generators (`correspondenceComb`, `nestedFrames`, `foldingInset`, and `chordWheel` — reserve `chordWheel` strictly for genuinely cyclic or interlaced structures, never a decorative wheel) live in [tools/kit/board.js](../kit.md#boardjs). Start from `examples/board/decameron.json` (a pattern) or `examples/board/frankenstein.json` (voices inside voices), and draw one with `python3 tools/preview.py --spec <file>`.

**At standard 3,** start with [`boardSheet`](../kit.md#sheetsboardjs) and name the one picture that carries the claim. Give marks `means` and let the key choose the colour. Any mark in a colour needs `means`; `ink` is the neutral tint. A heading that counts lists the ids of what it counts. Close a ring of arrows only where a source says that the last leads back to the first. A label never speaks of the reader’s buttons. More than eight boxes of one size are a table, unless they are truly a sequence.

- **Order.** Bands first, then rules, then cards and dots, then links, then text. Whatever comes later is drawn on top.
- **Grids.** For anything in rows and columns, declare a `grid` and place marks by `cell`. Never work out boxes by hand.
- **Cards.** At least 104 wide for a two-line title at 13 to 15. Rows about 55 to 62 apart with a gap of 8 or more. Titles under about 22 characters.
- **Edges.** Keep everything between 22 and 1378 across and 22 and 938 down, and 40 from a frame. Leave about 330 × 160 clear for the title box.
- **Text** is centred on its point unless you say `"anchor": "start"`.
- **How many.** Up to about 190 marks still read when most are cards in a grid. With free links and shapes, stay under about 70.
- **Opening a mark.** A band, card, dot, link or shape with an `id`, a `note`, a `locator` and `refs` opens in the reader and can be searched. Give one to every mark that a reader would want to ask about.
- **Faults.** The program refuses a board with words that do not fit, words that collide, cards that overlap, links through cards, anything under the title box, a repeated id or a note without a locator. Each message names the mark and says what to move. Never set type under 11 to make words fit. Cut words.

## Figures

Five older figures (who holds power in *The Wire*, war and home in *War and Peace*, killings and silver in *Burnt Njal*, eighteen days and the house of Kuru in the *Mahabharata*) are drawn by their own code in `atlas/reader/source-figure.js` from data in `data/figures/`. Their data can be reused for a similar work where a brief says so. Do not write a new one. Use a board.
