# The drawing kit

`tools/kit` draws sheets from short scripts. A script places people, furniture, buildings, coasts or family cards with plain calls, then writes a sheet folder that [`tools/build.js`](maps.md) reads like any other. For the full craft workflow, form selection, and `STAGE`/generator registration rules, read [AGENTS.md](../AGENTS.md), [How to draw a work](briefs/README.md), and [The forms](briefs/forms.md). Every shape, figure and building is on the contact sheet below, with the call or option that drew it. The examples show the map and tree parts at work.

![Every part of the kit](kit.jpg)

Start with one of the three examples. Run them from the repository root.

```sh
node examples/kit/red-death.js      # a cutaway: the seven rooms of Poe's abbey
node examples/kit/eighty-days.js    # real ground: Fogg's journey round the North Pole, with India inset
node examples/kit/middlemarch.js    # a family tree of 30 people, with two marriages across a generation
node tools/build.js --spec .scratch/kit/red-death/map.json --out .scratch/red-death.html
```

Each writes `.scratch/kit/<id>/`: the sheet's JSON files and `picture.svg`, the whole sheet as the reader first draws it. Open the picture in a browser to judge it. A second argument writes the folder somewhere else. `node tools/kit/sheet.js docs/kit.jpg` redraws the contact sheet. It needs Python with Playwright and Pillow, as `tools/capture.py` does.

## Parts

A part is `{ structures, lines }`, two lists for an [elevation or land chart](maps.md#coordinates-and-geography). The renderer draws every structure first and every line on top, so a line can never be covered. To draw a line that later shapes can hide, use `stroke`. Shapes cover the shapes written before them.

Pass a part as `scene` to `finish` or `writeSheet`. It writes `geography.structures` and `geography.lines`. On land maps the drawing can cross the shore, so a bridge can reach both banks. Ink and dark styles replace the tints with their own colours. The terrain switch hides the drawing. The small land thumbnail omits it.

Every figure and building takes `(x, y, options)`: the middle of the thing and the ground it stands on. All accept `scale`, `flip` and `turn`. At scale 1 a grown person is 16 units tall, and everything else is drawn to match, so give everything on one floor the same scale. Things face right until flipped. Up to scale 1.5 a person is a plain ink silhouette; larger, they are dressed.

### What does not belong on a museum plate

The kit began as a box of ready-made drawings. They still serve the examples and the sheets of standard 3. On [a museum plate](briefs/README.md) nothing is a ready-made sign, so these stay out:

| Leave out | Use instead |
| --- | --- |
| Everything in `figures.js`: people, animals, furniture, trees, ships | The thing drawn from its measures, with `strokes`, `pen` and `hatch` of [`paths.js`](#pathsjs). People are layers, not drawings |
| `battlement`, `window`, `door`, `stairs`, `column`, `ladder`, `roof` as they come | The same parts with their real sizes: so many treads of so many inches, a door of so many feet |
| `wall({ stuff })` and the five fixed hatches | The body of a cut filled by `hatch(outline, { angle, gap, w, cross })`, one pattern for each material |
| `cloud`, `sun`, `moon`, `skyline`, `glow` | Empty paper |
| `cable` for rope | A thin full line. A broken line means hidden |
| Drawn peaks, tree symbols, waves and tufts of grass on land | The model of heights, and tone or fine texture for what covers the ground |
| `emblems.js` as decoration | Words. A sign stands only where the key explains it |

### Measured ground and sections

Read the table in `tools/generators/<group>/base/`. Keep the units and the citations with the measures. Positions in the shared ground use the same origin. The three editions use the same paths, except that the relief edition has [continuous shading in place of hachures](briefs/README.md#how-it-is-drawn).

- `relief(base, { project, reserve, shoreline })` in [relief.js](../tools/kit/relief.js) returns the surface, streams and engraving rows. `project` takes a point from the ground to the sheet. Reserve the space needed for lettering. If the engraved coast curves between survey points, pass its rings in plate units as `shoreline` so the hachures stop at the drawn bank. Supply the chart’s soundings separately from spot heights. With `draw: false`, the same model gives `height(x, y)` and `profile(a, b, n)` for a cut. The profile includes both ends and gives distance and height in ground units.
- `section({ x, y, planY, scale, rows })` in [section.js](../tools/kit/section.js) projects a station and height with `point`, the same station and an offset with `plan`. A positive offset is behind the cut. Give `body` the actual faces in section, so the hatch ends at joints. Use the same conversion for the dimensions, levels and scale.
- `engravedPlaces(group, sheet, { positions, rows })` in [engraving.js](../tools/kit/engraving.js) keeps one stop per source place. Give each name its `place` id. For a second view give it a `projection` (`plan`, `section` or `detail`) and a `target` computed in that view. This leaves the route in its original coordinates. A leader is one continuous drawn stroke from near the name to near the point.

The island and its stockade share [one model](../tools/generators/treasure-island/base/island.json). Inspect the profile against the footing and the shore before putting a building on it. A river may cross the contours correctly at rest and still end short of a confluence in the finer drawing.

### shapes.js

| Call | Draws |
| --- | --- |
| `shape(points, kind, tint, hatch)` | One filled outline. Kinds: `masonry`, `cutaway`, `interior`, `roof`, `foundation`, `water`, `glass`, `metal`, `scaffold`. Hatches: `brick`, `diagonal`, `cross`, `horizontal`, `wave`. |
| `line(points, weight, kind, minZoom)` | A stroke over everything. Kinds: `wall`, `shaft`, `deck`, `cable`, `rail`, `canal`, `guide`. |
| `stroke(points, kind, tint)` | A line drawn as a thin shape, so later shapes cover it |
| `belongs(journey, ...parts)` | Parts that light up when a reader chooses this journey, or one of a list, on a sheet with standard 3. With the id of a stop, `"tour/stop"`, they light up only at that stop, and with the full route. It may also be the title of a volume: that says which one the parts come from, and nothing in the reader uses it now |
| `group(...parts)`, `place(part, x, y, { scale, flip, turn })` | Join parts; move one drawn about its own origin |
| `box`, `ring`, `arc`, `turned`, `offset` | Point lists: a rectangle, an ellipse, part of one, a turned list, a parallel line |
| `smooth(points, step, closed)`, `rough(points, { amp, seed })` | A curve through points; an outline made ragged |
| `ribbon(points, from, to)`, `arrow(points)`, `spiral(x, y, r)` | A band of changing width; a broad arrow along a curve; the arms of a whirl |
| `serpent(pairs)`, `comb(a, b, n, [dx, dy])` | Many short strokes as one line: courses, rails, fringes |
| `ground(top, base)`, `strata(top, base, depths)`, `hachures(top)`, `heightAt(top, x)` | Earth below a skyline, its beds, strokes down a slope, and the height of the skyline at x |
| `water(x, y, w, h)`, `cloud(x, y, w, h)`, `sun(x, y, r)`, `moon(x, y, r, phase)`, `skyline(x, y, w)` | Sea, a bank of cloud, sun, moon or crescent, the roofs of a far town |
| `wall(x, y, w, h, { stuff })` | A wall face of `brick`, `stone`, `timber` or `plain` |
| `battlement`, `opening`, `arch`, `arcade`, `window`, `door`, `stairs`, `roof`, `column`, `ladder` | Pieces of building. Openings are `round`, `pointed`, `vault` or `flat`; roofs `gable`, `hip`, `lean`, `cone` or `dome`. |
| `shade(tint, k)`, `dice(seed)`, `times(n, f)` | A darker or lighter tint, repeatable random numbers, a list of n |

### figures.js

| Call | Draws |
| --- | --- |
| `person(x, y, { pose, dress, tint, hat, hold, mask })` | Someone. `POSES`, `HATS` and `HELD` list the choices. Dress is `coat`, `gown`, `robe` or `cloak`. |
| `crowd(x, y, { w, rows, pikes })` | Many people as one outline per rank |
| `horse(x, y, { gait })`, `rider`, `ox`, `dog`, `bird`, `flock`, `fish` | Animals. Gaits are `stand`, `walk` and `gallop`. A rider takes the options of a person. |
| `wheel`, `cart({ load, draw })`, `carriage({ horses })`, `boat({ crew })` | Vehicles on land and a rowing boat |
| `ship({ sails })`, `steamer`, `train({ cars })`, `balloon` | A three-master, an 1870s steamer and train, a balloon |
| `table({ laid, cloth })`, `chair`, `throne`, `bed({ canopy, sleeper })`, `fire`, `hearth` | Furniture |
| `shelf({ of })`, `chest`, `barrel`, `crate`, `sack`, `coffin({ lid })`, `altar` | Stores. A shelf holds `books`, `jars`, `bottles` or `skulls`. |
| `candle`, `brazier`, `chandelier`, `clock({ hour })`, `curtains({ w, h })` | Light and hangings. A chandelier and curtains hang from y. |
| `tree({ kind })`, `rock`, `grave`, `well`, `barrow`, `cave` | Ground. Trees are `oak`, `pine`, `poplar`, `palm`, `bare` or `bush`. |

#### Engraved figures, for standard 3

`engraved` in the same file draws people and animals with tapered pen strokes, light and shadow. Wrong names throw and list the choices.

| Call | Draws |
| --- | --- |
| `cast(x, y, { stance, build, dress, head, beard, cloak, arm, shield, tint, scale })` | One person. `STANCES` has 18, `BUILDS` 8. Dress is `tunic`, `mail`, `plate`, `leathers`, `robe`, `gown`, `rags` or `furs`. |
| `throng(x, y, { w, n, rows, arms, banners })` | A crowd or a rank of soldiers. Keep it small and without names. |
| `horseman({ gait, … })`, `steed({ gait, saddle, barding })` | A rider takes the options of `cast`. `STEEDS` lists five gaits. |
| `dragon({ pose, wing, fire, rider })`, `serpent({ pose })`, `saurian({ pose })` | Large creatures. `DRAGONS` has five poses, the others three. |
| `hound({ pose, collar })`, `raven({ pose })` | Four poses and three |

Give a named person one sign that the book gives them, at 24 units or more. A creature that appears twice takes two poses.

### buildings.js

| Call | Draws |
| --- | --- |
| `house({ floors, roofs, stuff, snow })`, `hut`, `tent` | Dwellings |
| `tower({ top })`, `church`, `castle`, `gatehouse` | A tower topped with `battlement`, `cone`, `dome`, `ruin` or `flat`, and larger works |
| `bridge({ arches })`, `jetty` | Crossings |
| `cutaway({ floors, cellar, attic })` | A house with its front off. It also returns `rooms`, each with `name`, `x`, `y` (its floor), `left`, `right`, `top`, so furniture and people can be stood in them. |
| `hull({ sails })` | A three-master sawn open, with nine named rooms |

### map.js

| Call | Gives |
| --- | --- |
| `flat(box, bounds)`, `conic(box, bounds)`, `polar([x, y], r, { edge, up })`, `globe([x, y], r, { lon, lat })` | A projection fitted to a box: plain degrees for a strip of the world, Lambert's cone for a country, a view down on a pole, the world as a ball with one place in the middle. `p.at(lon, lat)` is a point on the sheet. On a globe `p.seen(lon, lat)` says whether the place is on the near side, and `shores()` and `streams()` leave out the far side. |
| `scale(p, distance, units)` | `geography.scale` for that projection, with a true width. On an invented land `p` is `{ unit: () => units of the plate in one league }` |
| `trace(file, bounds, { reach, islands, names })` | Coasts and rivers from a Natural Earth GeoJSON file, cut to the bounds and simplified, in degrees |
| `shores(p, outlines, { box })`, `streams(p, lines, { box })` | Those outlines and rivers put on the sheet and cut to a box, for `land.coast` and `land.rivers` |
| `path(p, stops)` | A soft line through points in degrees, for roads, rails and sea lanes |
| `panel(x0, y0, x1, y1)` | The box of one panel of a sheet split by `geography.panels` |
| `range(points, { rows })`, `wood(outline, clearings)`, `town(at, { cols, rows, skip, civic })` | Short ridges along a line, a forest with clearings, a town of street blocks for `land.blocks` |
| `pins(p, places, { nudge, most })` | `at`, the point of every place with `real_geo`, and `moved`, a list of those you nudged and by how far. A nudge over 14 units is refused |
| `contradictions(relations, at, { names, notes })` | What the drawing gets wrong while it is being built. `landSheet` gives it `geography.bearings`. The finished plate is held by `tools/check-ground.js`, whatever built it. A relation is `{ from_id, to_id, bearing, distance, unit }`. A bearing is `NE` or `north-east`, in any letter case, and may be 60 degrees out. Distances in one unit are compared with each other. An id that is neither in `at` nor in `names` is a fault. `notes` collects what could not be tested |
| `rose(x, y, r, { kind })`, `bar(x, y, width)`, `plaque(x, y, w, h, { kind })` | A compass (`star`, `wind`, `needle`), a scale bar, and a title piece (`plate`, `scroll`, `stone`) |
| `seaMark(kind, x, y, { scale, flip })` | One of `serpent`, `whale`, `galleon`, `longship`, `dhow`, `kraken`, `gulls`, `whirl`. Two are plenty for a sheet, and sibling maps should not share them |
| `swords(x, y, r)`, `flag(x, y)`, `volcano(x, y)` | Marks for a battle, a camp and a burning mountain |

### ground.js

Where the places of a book lie from one another, once for all its plates. [One ground](briefs/forms.md#one-ground) says why.

| Call | Gives |
| --- | --- |
| `loadGround(group)` | The grounds of `tools/generators/<group>/ground.json` by theater: `{ unit, basis, at: { place_id: [east, north] } }`, or null |
| `onPlan(at, { axes, box, ids })` | `{ place_id: [x, y] }` for a map or plan, one scale both ways |
| `onSection(at, { across, x: [left, right], ids, even })` | `{ place_id: { x, behind } }` for a cutaway, in the order in which the line meets the places. `behind` is how far a place lies beyond the cut, or before it when negative. `even`, from 0 to 1, gives a crowded stretch more room and never changes the order |
| `kindOf(axes)`, `against(axes, from, to, way, reach)` | What a plate can say of a direction, and whether it says it right |

A place that the ground lacks throws. Add it to the ground, so that every sheet has it there.

### terrain.js

Invented ground with the character of a surveyed coast. Give a few points and a `seed`; the same seed always draws the same land. Do not use it for a real coast.

| Call | Gives |
| --- | --- |
| `coastline(points, { seed, rough, capes, spits, firths })` | A coast with bays at several scales. Each cape, spit and firth is `{ path, width }` |
| `islands([x, y], { n, spread, size })`, `skerries(coast, { n })` | A group of islands, and rocks off a coast |
| `ground(land)` | What the other calls ask about the land: `dry`, `inland`, `high`, `shore`, `bank` |
| `river(points, { on, into, swing })` | A river that wanders more as it nears the sea and ends on the shore, or in the river `into` |
| `delta(mouth, toward, { size, arms })` | `limb` for the coast, `arms` for the rivers, `flats` for the marsh |
| `range(points, { passes, spurs, breadth })` | `ridges` and `hills` for one range: a file of massifs, each a step aside of the last. A pass is `[x, y, radius]`. Set its title 30 to 40 units off the line |
| `lake`, `cover(points, { patches })`, `ice` | A lake; a wood, marsh or desert with an uneven edge; pack ice |
| `beside(line, { off, from, to })` | A soft line beside a coast, range or river, for a title to follow |
| `harbour(on, [x, y])` | The nearest point of the shore, for a port |
| `groundFaults(land, { gorges })` | Rivers that end on dry land, run over a range or are as straight as a canal. Name a gorge `[x, y, width]` where the book has one |

### route.js

`road(points, { on, kind })` leads a road or sea lane through places, round hills and bays. `network({ on, roads })` then gives `way(from, to, mode, { via })`, the bends of a leg that follows those roads and lanes, and `faults(legs)`: a walk over more than 12 units of water, a ship on land, and a leg that leaves a road which joins both its ends. A drawn lane may carry a leg by land, as a ferry. Use `via` when the book says which way they went, not to mend a line.

### tree.js

| Call | Gives |
| --- | --- |
| `tree({ rows, gap, couple })` | A tree whose generations stand at the y values in `rows` |
| `person(id, row, name, epithet, more)` | A card. `more` takes any node field: `house`, `major`, `note`, `locator`, `refs`, `kind`. |
| `marry(a, b, kids, more)`, `link(from, to, kind, more)` | A union whose children hang from one line; any other tie, such as `kin`, `foster` or `secret-parent` |
| `layout()` | `nodes`, `unions` and `edges` for the sheet, and `crossings`, a list of every line that crosses another or runs through a card |
| `bands(rows, labels, { half })`, `regions(bands)` | A tinted strip behind each generation, and the same strips as `places.regions` |

### sheets/genealogy.js

This builds a whole family tree from [sources](sources.md). You give the bands and say who the main people are. It works out the generations, keeps couples side by side, orders each row so that few lines cross, sizes each card to its words and routes every line.

```js
const { genealogySheet, writeGenealogy } = require("../kit/sheets/genealogy");
const built = genealogySheet("coldfire", "coldfire-genealogy", {
  bands: [{ id: "colony", houses: ["colony"] }, { id: "tarrant", label: "House Tarrant", houses: ["tarrant"], people: ["the-unnamed"] }],
  heroes: ["gerald-tarrant"],
  colors: { tarrant: "#8f2d38" },
});
writeGenealogy("data/coldfire-genealogy", built);
console.log(built.report);
```

| Option | What it does |
| --- | --- |
| `bands` | `{ id, label, houses, people, tint }`, top to bottom. `people` wins over `houses`. The label comes from the sheet's `groupings` when you leave it out |
| `families` | The order of the houses from left to right, as a wish |
| `pins` | `{ id: { x, row } }`. `x` runs from 0 to 1 across the sheet, and `row` counts down inside the band. Two to four are plenty |
| `heroes`, `colors`, `houseNames` | The solid cards, the colour of each house, a shorter name for the key |
| `composition` | `"bands"`, the default, stacks ages or worlds down the sheet. `"facing"` sets two houses against each other, with `side: "left"`, `"middle"` or `"right"` on each band. `"fan"` puts one person in the middle of all the others |
| `hub` | For a fan: the person in the middle. Everyone needs a path of ties to them. A fan needs no bands |
| `join` | `{ "made by": ["creation", "eugenics"] }` gives several kinds of tie one sign and one line in the key. Only kinds that mean nearly the same may share a word: `ALIKE` in `tools/review/joins.js` lists them |
| `omit` | `{ id: "why this person is not on the sheet" }`, at least three words each. “Not needed here” is no reason |
| `scope` | `{ houses, people, volumes, why }` cuts one lineage or some volumes out of a large cast. `why` says which one, and where the others are; give the sheet its own `id` and `name` |
| `rest`, `focus` | Kinds or link ids to draw at rest, or to keep for focus |
| `keep` | People to show although no tie at rest holds them |
| `emblems` | `[{ id, marks }]`, with the id of an emblem in the sources |
| `lens` | `"volumes"` or `"eras"`. A group of several volumes gets a volume lens |
| `via` | `{ linkId: points }`, your own bends for one link |
| `seed`, `runs`, `effort` | Another seed gives another arrangement. The same input always gives the same sheet |

Bonds, oaths, patronage, vows, possession and counterparts are company, not descent. They wait until the reader chooses a person, and then appear as light arcs with their words. Nobody is left off in silence. For someone tied to the tree only by company, name the tie in `rest`, put the person in `keep`, or give the reason in `omit`. `report` lists who was left off and why, the kinds in the key and those that wait for focus (`onFocus`), the crossings, the size of each unconnected family (`islands`) and any note that found no room.

The builder refuses a sheet on which one line lies on another, or runs through a card, a band title or a sign. It also refuses a tree that is too tall or too wide. Split such a tree by lineage with `scope`. It stops as well at these:

- A name in the layout that the sources do not hold.
- Someone who is their own child or forebear, is born to two couples or has three parents by birth. A second story about a birth is fine when it is marked `disputed`, `inferred` or `false-belief`.
- More than seven kinds of tie in the key. The rarest kinds wait for focus by themselves when that leaves nobody without a tie. Otherwise use `join` or `focus`.
- A plate with fewer than half of its ties at rest.

Choose the composition for the work. A dynasty over many ages wants bands, a feud or a marriage of two worlds wants houses that face each other, and a book about one person wants a fan. Do not give every work the same one.

The sign of a tie stands once on the line its arms share, or once on every arm. `figureOf`, `oneFigure`, `kindsOf` and `unsigned` in `atlas/render/genealogy.js` say which links are drawn as one line, which kinds share a sign and which arms have none. Any check of a tree should ask them.

`arrange` and `fan` in `tree.js` are the layouts alone, and `auditLinks` in `route-links.js` checks any set of lines, at any angle.

### sheets/timeline.js

This builds a whole timeline from [sources](sources.md). You say what to follow and in which colours. It sizes each era by what happens in it, gives a band only to the eras where something happens, sets every name beside its own mark and leads each link out by the empty side.

```js
const { timelineSheet, writeTimeline } = require("../kit/sheets/timeline");
const built = timelineSheet("solar-cycle", "solar-cycle-timeline", {
  tints: { whorl: "#9c6a22" },
  breaks: ["epoch-deep-time"],
  lead: ["lnk-claw-bootstrap", "lnk-juturna-bootstrap"],
});
writeTimeline("data/solar-cycle-timeline", built);
console.log(built.report);
```

| Option | What it does |
| --- | --- |
| `form` | `"chronicle"`, `"cycle"` or `"braid"` (structured 2D multi-axis timelines in the shared Chronicle / Blueprint / Ink styles). By default what the sheet recommends |
| `tints` | A colour for each track, region, actor or tour |
| `picture` | Retired. A timeline has axes |
| `lead` | The few links that carry the argument, drawn heavy |
| `major` | The few events to set large. By default what the sources call major |
| `breaks` | Eras after which years are passed over |
| `omit` | `{ id: "why it is not on the plate" }` for an event, span, link, track or era. An era takes its events with it |
| `names` | `{ id: "shorter name" }`. It is the name in the sources with words left out, in the same order |
| `threads` | For a braid: `[{ id, label, entities, region, weight, color, ends }]`. A thread follows the entity it is named after, or the ones in `entities`. `ends`, such as `"death"`, cuts it at its last event |
| `regions` | For a braid: `[{ id, label, tint }]`, the sides the threads belong to |
| `knots`, `lasts` | For a braid: which events are knots, and `{ eventId: [t0, t1] }` for those that last |

A person counts at an event only when the sources say they were there. Someone with the role `subject`, `teller`, `mentioned` or `descendant` gets no lifeline through it, even when `entity_ids` names them too.

When an era holds too much, its lesser dates wait for a closer view first. Then runs of small events are gathered under one numbered mark, and a line at the foot names each of them. If that is still too much, the builder refuses the sheet and says which era is too full. It also refuses an event dated outside its era, anything drawn outside the era it belongs to, a thread tied into a knot after its end, and a name in the layout that the sources do not hold.

`report` lists the numbered marks, any link without its words and, for a braid, how often threads cross.

#### Multi-axis 2D zoom-resolution timelines (Tier 1 standard)

Every Tier 1 timeline uses explicit 2D coordinate axes (`story`, `reading-2d`, `theaters`, `volumes`, `characters`, `dual`, `curve-2d`, with custom `dynamic.projectionLabels` and `dynamic.theaters`) as [the form guide](briefs/forms.md#timeline) says. In the layout:

- **3-tier semantic zoom:** Set `lod` / `minZoom` so `1×` framed-print overview shows major milestones + a density rug, `1.6×` opens chapter/arc beats, and `2.8×+` reveals full scene detail without resting label collisions.
- **Linkage for every located event (`place_ids[]`):** Every located timeline event links to its canonical `scene_id` → `place_ids[]` so hovering or selecting an event in side-by-side reader mode highlights its location(s) on the paired Tier 2 map(s) while preserving independent pan & zoom on both panes.

### sheets/land.js

This builds a whole map from [sources](sources.md). You draw the ground and say where places stand. It leads the roads and journeys over the ground, finds room for every name and says what is still wrong.

```js
const { landSheet, writeLand } = require("../kit/sheets/land");
const built = landSheet("coldfire", "coldfire", {
  ground: { coast, lakes, rivers, ridges, hills, forests },
  at: { jaggonath: [312, 692], kale: [304, 532] },
  roads: [{ id: "road-kale", through: ["jaggonath", "briand", "kale"] }],
  features: { "feat-divider-mtns": { along: beside(spine, { off: 12 }), size: 13 } },
  block: { at: [664, 34], width: 214, kind: "scroll" },
});
writeLand("data/coldfire", built);
console.log(built.report);
```

| Option | What it does |
| --- | --- |
| `ground` | The land. It may also hold `gorges` for `groundFaults`, and `theaters`, the ids of those that it shows. A place of any other theater, or of a kind such as `orbit` or `dream`, needs an inset |
| `at`, or `project` and `nudge` | Where places stand: points, or a projection that places all with `real_geo` |
| `roads` | `{ id or name, kind, through }`. `through` mixes place ids and points |
| `features` | A title for each named feature: `at`, or `along` a line, with `size` and `wrap`. `false` leaves it out |
| `legs` | `{ connection_id: { via, mode, off } }`, for the few legs that need it |
| `story` | **Disallowed on base reference maps** (produces a fault). Base maps render only the reference geography at rest; supply world phenomena via `geography.overlays[]` and every character’s path dynamically via `books` and `passages.json` |
| `overlays` | Toggleable world-phenomena layers (`geography.overlays[]`: currents, barriers, faults, battlefronts, zones, annotations) layered dynamically over the clean reference plate in the reader |
| `march` | `{ unit, widest, columns: [{ from, to, tint, name }], counts: { visit_id: { value, said, why, source } } }`. All columns share one scale. The band is solid where the text gives a number and hatched between. Each column needs 5 counts. Columns of two colours need a `name` for the key |
| `battles`, `arrows` | A mark with a date, and a sweep with words. Both need `source` |
| `insets` | `{ title, box, ground, at }`: framed ground of its own for another scale or another world. `ground` is land, `"void"` or `"dream"`. A leg between it and the map becomes a break |
| `block`, `scale`, `compass`, `marks`, `scene` | The title piece, the scale or a sentence about it, a compass, sea marks, and parts of your own |

**Everything the plate says is held against the sources.**

- `source` is the id of an event, scene or visit. The text may give no number and no name that this record does not have, and must share a word with it. Without `source`, give `locator` and `refs`, and leave numbers out.
- A count must stand in the note of its visit, or of the record in `source`, in figures or in words. There it is judged against the book.
- A host that grows needs `why`, in the words of the note, such as `"with the corps of the north"`. The caption prints it.
- A caption may use its own words, but no number or name that the note does not give.
- An id that the sources do not have is a fault wherever the layout names one.
- `report.proofs` lists each text with its source. `report.notes` lists what a person should check.

`writeLand` runs `tools/review.js` on the finished sheet and writes nothing if it finds a fault that must be fixed. So do `writeCity`, `writePhases`, `writeBoard`, `writeCutaway`, `writeGenealogy` and `writeTimeline`. Pass `{ draft: true }` to look at a sheet while you draw it. A draft cannot go into `data/`.

Names keep off coasts, rivers, roads and each other. The choice is made once, here, and saved as each place's `offset`. `report.faults` should be empty before the sheet is published. `report.numbers` gives the wrong legs, the names still on a shore and the usual bend of the rivers.

### city.js

A walled or open town, grown from a few points. The same `seed` always gives the same town.

```js
const { city } = require("../kit/city");
const plan = city({
  seed: 4, style: "canal", // medieval, planned, desert, canal or hill
  wall: { line, tower: "bastion", ditch: { width: 16, water: true } }, // or bounds, for an open town
  water: [{ id: "ouder", line: [[620, 230], [640, 960]], width: 22 }],
  gates: [{ id: "west", at: [222, 488], road: [[120, 540], [-20, 556]] }],
  squares: [{ id: "dam", at: [700, 344], size: [70, 46], kind: "market" }],
  streets: [{ id: "high", name: "High Street", line: ["west", "dam", [1030, 536]] }],
  quarters: [{ id: "old", name: "Old Side", at: [640, 384], kind: "tenement" }],
  landmarks: [{ id: "minster", at: [558, 330], kind: "church" }],
});
const part = plan.draw({ night: false });
const { titles, missing } = plan.titles();
```

- Quarters are `mixed`, `tenement`, `craft`, `estate`, `garden`, `temple`, `camp`, `ruin`, `burnt` or `waste`. Each ground belongs to the nearest quarter, or give an `outline`.
- Landmarks are `church`, `temple`, `palace`, `keep`, `tower`, `hall`, `theatre`, `arena`, `barracks`, `mound`, `steps`, `house` or `monument`.
- `terraces`, `piers`, `grid`, `fields`, `suburb` and `land` are in the comment at the head of the function.
- A bridge appears wherever a street crosses water.
- With `land`, a canal or a wet ditch opens into the sea along the shore, between two short arms of stone.
- By night, light lies on the streets and on the house fronts beside them. `lamps` is its colour.
- `plan.walk(a, b)` finds a way through the streets, gates and bridges, or gives `null`. `plan.along(a, b)` gives the wall between two points.
- `plan.faults` names what contradicts itself, such as a street that goes through the wall with no gate. It should be empty.
- `draw({ plain: true, loss: ["old"] })` gives a small plan with a burnt quarter. House walls that do not fit the `budget` wait for a closer view.

### sheets/city.js

`citySheet(group, sheetId, layout)` and `writeCity(folder, built)` build the whole sheet from [sources](sources.md). `layout.city` is what `city` takes. The rest is what [`landSheet`](#sheetslandjs) takes.

- Give a part the id of a place, feature, road or region of the sources. Its name comes from there, and a `name` in the layout is refused.
- A part whose id is in no source is drawn without a name.
- Each leg of a journey is led through the streets. `by: { connection_id: "water" }` sends one by boat.
- `night: true` draws the town by lamplight, with a dark title piece.

### phases.js

`phases({ plan, window, sides, phases, lead, heading })` draws 3 to 6 states of one plan. A state is `{ id, title, date, note, marks }`. A mark is `{ id, kind, side, points, name, locator, quarter }`. The kinds are `held`, `attack`, `sortie`, `move`, `breach`, `loss`, `camp`, `battery`, `trench`, `fleet`, `fire` and `note`. It throws for a state without a date and for a mark without a locator. `lead` is the number, from 0, of a state to draw large.

### sheets/phases.js

`phasesSheet(group, sheetId, layout)` and `writePhases(folder, built)` build that sheet from [sources](sources.md).

```js
const built = phasesSheet(group, "holt-siege", {
  city: spec, window: [290, 150, 860, 640], // or plan, for one of your own
  at: { "west-camp": [335, 570] },          // places that are not parts of the city
  sides: { town: {}, crown: {} },           // house ids. The second is drawn with a pale core
  marks: { "gate-stormed": { via: [[700, 740]] } },
});
```

- The states are the sheet’s `presets`, with their `label` and `event_ids`. Each event needs a `calendar_date`, `place_ids` and `refs`.
- The kind of a mark comes from the event’s `kind`. A kind it cannot draw becomes a number only, listed in `report.numbersOnly`.
- The side is the house of the first person of the event. Set `marks[id].side` where that is wrong.
- The reader gets a journey through all states, the sheet’s `tours`, and a region for each frame.

### board.js

Declarative mark generators for `diagram:board` plates (`tools/kit/board.js`). Each helper returns an array of valid mark objects that compose directly into `geography.spec`.

| Call | Generates |
| --- | --- |
| `correspondenceComb({ box, letters, hubs })` | Ordered letter strip along a spine with dashed missing-letter notches and routed addressee/correspondent hubs |
| `nestedFrames({ box, frames, inset })` | Concentric framed bands for stories-within-stories or nested architectural shells |
| `foldingInset({ box, title, stations, folds })` | Framed inset for non-Euclidean interiors or portal folds with threshold stations and curved cross-fold links |
| `chordWheel({ center, rx, ry, nodes, chords })` | Polar ring of stations with inward-bowed quadratic chords — reserve strictly for genuinely cyclic or interlaced structures, never a decorative wheel (see [forms.md](briefs/forms.md#board)) |

#### Drawn structures, for standard 3

Each is a picture that carries a claim. An entry may carry `id`, `name`, `note`, `locator` and `refs`, and then a reader can open it. `emblem` is a name from [emblems.js](#emblemsjs).

| Call | Draws |
| --- | --- |
| `cardSpread({ at, size, spread, cards })` | A hand of cards. A card with `hidden` lies face down. |
| `gateRing({ at, rx, ry, gates, core })` | Gates to other realms about one middle. A gate can be `closed`. |
| `custodyRibbon({ stops, tint, emblem, end })` | One thing on its way from hand to hand. `end` is `held`, `lost` or `given`. |
| `tornTrunk({ at, height, halves })` | One stock torn in two, with the boughs of each half. A bough can be `withered`. |
| `roster({ box, volumes, members })` | A company that shrinks. It counts who is left in each volume. |

`meaning(marks)` lets a mark say what it means and not which colour it has.

- Give a key item `means` and a `tint`, and give the marks the same `means`. It throws when they disagree.
- Every mark in a colour needs `means`: a card, dot, link, word, drawn shape or emblem. `ink` is the neutral tint.
- `meant(marks, "oath")` gives `means` to all the coloured marks of a drawn part. `meant(marks, { blue: "alive", red: "dead" })` does it for each colour.
- A word printed in the colour can stand in for a key item: `{ mark: "text", text: "Eterne", tint: "gold", explains: "eterne" }`.
- One colour may mean two things only if their marks differ in shape or line.

`misprints(marks, { title, cycles })` returns `faults` and `looks`.

- A heading with a number lists what it counts, by id or by the words printed: `counts: ["relic-bow", "relic-cloud"]`. A heading with two numbers takes two lists. A bare number is refused.
- Arrows that close a ring say that the last thing leads back to the first. `cycles: { mark_id: source_id }` names the source that says so. Otherwise leave the last arrow out.
- It also finds an arrow that says nothing, words about the screen, a title box on the frame, and a card over a sign. Clean uniform museum card grids are welcomed (never penalized for uniformity).

### sheets/board.js

`boardSheet(group, sheetId, layout)` and `writeBoard(folder, built)` build a whole board from [sources](sources.md).

```js
const built = boardSheet("wizard-knight", "wizard-knight-oaths", {
  structure: "two swords change places at the river", // the one picture that carries the claim
  cartouche: [218, 116],
  omit: { "lens-surface-knight": "a way of reading, not a thing" },
  marks: ({ item, chain }) => [
    ...meant(custodyRibbon({ ...chain("cust-eterne", spots), tint: "gold" }), "eterne"),
    { mark: "text", at: [444, 184], text: "Eterne", tint: "gold", explains: "eterne" },
    { mark: "dot", at: [148, 404], r: 5, means: "oath", ...item("oath-disiri") },
  ],
});
```

- `item(id)` gives the name, note, locator and refs. `chain(id, spots)` gives the stops of a custody ribbon, one spot for each hand.
- Every item, motif and chain in the scope is drawn, or has its reason in `omit`.
- Words keep to the sources. A mark with the id of an item says what the item says. Any other text that names somebody or gives a number needs `source`, the id of a record that says so. `report.told` sets such words beside their record, and `report.ownWords` lists the words that rest on none.
- `report` lists the looks, the links that are not drawn and the tour stops that lost their mark.

### sheets/cutaway.js

`cutawaySheet(group, sheetId, layout)` and `writeCutaway(folder, built)` build a whole cutaway from sources.

```js
const built = cutawaySheet("wizard-knight", "wizard-knight-worlds", {
  scene, cartouche: [1216, 108], // the middle of the title piece
  worlds: { "1 · Elysion": 52, "2 · Kleos": 134 },
  places: { "round-tower": { thing: [1150, 328, 20, 48], side: "left" } },
  figures: [{ entity: "valfather", look: ["horned helm"], at: [612, 304], height: 58 }],
  captions: [{ text: "Escan kneels and Able stands", source: "w2-escan/niflheim", at: [556, 913] }],
});
```

- `thing` is the box of what the place names. The marker stands beside it, with a short tick. Use `at` for a stretch of ground.
- `figures` lists who is drawn, the ground under their feet, and the words of the sources that say how they look. `report.figures` gives the locator. The builder finds every engraved figure in the scene by itself. It refuses a marker on one, and a height that is not the height drawn.
- `titles` are names of places in the sources. What somebody does is a caption with its `source`, and stands within 220 units of the place where it happens.
- `name` in a place is a shorter form of its name, for a sheet of one building: `Sail locker` for “Sail locker of the Castillo Blanco”.
- `tours: { "wall/gold": "guzmans-cabin" }` makes a journey of each reading tour in the view. Each stop stands at the place where it happens. `ways: [[from, to, [[x, y]]]]` gives the bends between those places. `report.unwalked` lists the stops that have no place. `report.elsewhere`, printed as LOOK when the sheet is written, lists the stops that stand somewhere other than their scene. A stop may stand where its scene is remembered or told of, if its words say so.
- `omit` gives a reason for each place: `{ id: "why it is not drawn" }`.
- `captions` say what happens where, only when a cutaway explicitly carries narrative annotations. Clean Tier 2 architectural cutaways with dynamic overlays and routes legitimately carry zero resting captions.
- The title piece is part of the drawing and is set in type of 11 or more. `block: { kind: "open" }` leaves its plaque away and sets the words on a quiet sky.
- It refuses rectangles of water or ground, a marker on its thing, a title box on the frame, a scale bar on a sheet that is not to scale, a named figure under 24 units, and one creature drawn twice in one pose. It also refuses a marker on a figure, ground that ends in an upright cut, a bare slab, and icicles that are all one drawing. List a building in `buildings` when its cellar floor is a rectangle.

### paths.js, emblems.js, scene.js and palette.js

#### paths.js

Shapes as points (`circle`, `star`, `diamond`, `drop`, `crescent`, `leaf`, `flame`, `blade`, `limb`), as path strings for boards (`d`, `circlePath`, `ellipsePath`, `starPath`, `diamondPath`, `polyPath`) and as parts (`soft`, `facet`, `shadow`, `glow`, `pen`, `strokes`, `hatch`, `contour`).

#### emblems.js

`EMBLEMS` lists 63 signs, such as `sword`, `flame`, `moon`, `raven` and `gate`. Each has three values and works in every style. `emblem(name, { at, size, tint, turn })` is a part. `emblemMarks` gives the same as board marks. `boardFromPart(part, { tint, at, scale })` turns any part into board marks.

#### scene.js

`atmosphere`, `mist`, `pool`, `shaft` and `rays` are air and light. `terrain`, `sward` and `cavern` are ground with lit and shaded slopes. `pondOn` lays water in a hollow, `stream` runs it along rock, and `shoreline` lets land go under it. `icicles` hangs ice from a roof in clusters, each piece different. `steps` names a stack of worlds. `lifeline(line, marks, { tint, edge, ink, width })` is the line of a painted timeline, a form that is retired, with its marks.

#### palette.js

`paletteFor(group)` holds one palette for each group. `tint(id, { sheet })` gives the colour of a person or house. It is the same on every sheet, unless an override says why. `check()` tests the contrast in all three styles. `audit(sheet, { id: hex })` lists the colours that a sheet got wrong.

`diagram:board` marks also accept optional `lens` (string or list of strings) and `when` (`{ lens, mode, focus, show: "only" | "hide", tint, line, weight, alpha }`). Paired with `geography.dynamic.presets`, one canonical structural plate can toggle clean thematic layers across SVG and Canvas2D. (`hypothesis` / `geography.hypotheses` are disallowed on standard-3 sheets.)

## Genealogy & relations primitives cookbook

`atlas/render/genealogy.js` already supports rich typographic and narrative primitives for Tier 3 (`tier: "relations"`) genealogies and character-relation plates:

- **Canonical lineage, succession & character-relation edges (`edge.kind`):** Beyond `parent`, `marriage`, and `secret-parent`, use `biological`, `adoptive`, `foster`, `succession`, `reclone`, `memory-transfer`, `blood-imprint`, `doppelganger`, `counterpart`, `oath`, `patronage`, `professed`, and `bond` so distinct canonical channels keep distinct strokes, glyphs, legend entries, and edge lenses. Bloodline pedigrees (`form: "genealogy"`) enforce the 60% lineage floor; broader Tier 3 character-relation/progression plates (`tier: "relations"`, `relations` or `genealogy:relations` form) accept non-blood oaths, faction ties, and progressions cleanly.
- **Visual hierarchy (`solid`, `size`, `major`):** Set `solid: true` and `size: 13..16` on anchor figures (such as Severian or Silk) so key cards read at plate scale while minor figures recede.
- **Multi-form identities (`forms`, `capsules`):** Attach `forms: [{ name, kind, context }]` (`kind` in `"name" | "alias" | "title" | "disguise" | "transformation" | "incarnation" | "identity"`, plus optional `certainty`, `refs`, `era`, `eraOrder`) to keep one person on one card across masks and offices, or group co-hosted/composite figures with a shared `capsule`.
- **Epistemic discipline (`certainty: "false-belief"`, `annotations`):** Mark narrated-but-false kinships with `certainty: "false-belief"` (excluded from vertical descent and marked `×` in the key) and use `annotations` for archival margin notes.
- **Eras (`eraOrder` / `eraSpan` + `dynamic.presets`):** Give presets by era when a family or a company changes, so that readers can compare its state at two points of the story.
- **Rank-inconsistent descent:** In lineage cone views, the renderer checks signed-path consistency (`g(child) - g(parent) = 1` across direct-descent edges); on cycles or multi-generation diamond contradictions, numeric `GEN ±N` tags are automatically suppressed in favor of layout levels and a `"Rank inconsistent"` (or `"∞ Paradox return"`) notice.

### write.js and sheet.js

| Call | Does |
| --- | --- |
| `finish(sheet)` | The last line of a generator: writes the folder and `picture.svg`, and prints the plate's weight against its limit |
| `writeSheet(dir, sheet)` | Tidies the scene, checks the sheet and writes it. It refuses, and writes nothing, if an id, name, note or source (HTTP/HTTPS URL or printed citation) is missing, a place is off the sheet or on top of another, a route names an unknown stop, or an elevation leg has no passage. |
| `merge(part, { crisp, tiny, reach })` | Strokes of one color joined into one path where nothing lies between them, and straight steps for what is too small to show a curve. For a picture of many small people |
| `lean(part, { off, under })` | The same shapes with fewer points, before `tidy()`: a sheet full of figures loses a fifth of its weight |
| `faults(sheet)`, `tidy(part)`, `weigh(spec)`, `picture(spec)`, `LIMIT` | The checks alone; rounding and joining strokes; the plate's bytes; the picture; base limits in KiB (`LIMIT.land` is 48 KiB; `tools/build.js:plateLimit()` and `tools/review.js` raise land maps with `geography.structures` or `geography.lines` to 128 KiB) |
| `node tools/kit/sheet.js [out.jpg]` | The contact sheet |

## A measured section in eight steps

1. **Take the measures.** The [table of the base](briefs/forms.md#one-base) gives levels, lengths and thicknesses with their sources. What is missing is asked for with `$CORPUS/tools/look.py ask`. The sheet’s `note` says what is borrowed from a real thing of the kind and what is assumed.
2. **Choose the line of the cut** on the plan of the same places, and the one scale. Write the scale and the levels as named numbers at the top of the script, in the measure of the book, and convert them in one function. Never type a coordinate that another can be worked out from.
3. **Draw what is cut** first: ground, walls, hull, decks. Heaviest line, filled by material. If the plate does not hold with this alone, the line or the scale is wrong.
4. **Draw what stands beyond,** from near to far, in thinner and lighter lines.
5. **Build before you furnish.** Frames, beams, treads and courses at their real spacing. Then the things the text names, each from its real size.
6. **Letter and measure.** Rooms in `places.settlements`, headings in `places.titles`, small things in `places.details` with a `minZoom`. Then levels, scale bar, measures and the small plan with the line A–A′.
7. **Lay the ways.** Every leg of a route gets a passage with a `via` bend through a door or up a stair, or the trail cuts through walls. Each route needs `refs` into the book’s `sources`.
8. **Write, look, redraw.** End with `finish(module.exports)`, put the picture beside its reference plates, and [write down what is wrong](briefs/README.md#look-and-write-down-what-is-wrong).

A map follows the same steps with a projection and a model of heights, a tree with generations.

The sheet writer accepts HTTP and HTTPS addresses and printed citations. For an unlinked edition, give the author, title, edition and passage, as in `H. G. Wells, The War of the Worlds (1898), II.10, The Epilogue`. A middle dot can also separate the title from the locator. Each list has its own numbering. When `geography.sources` is supplied, the writer uses that list for the sheet. Keep book references in the order their route and visit indices expect.

## Real ground

Coasts and rivers come from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain. Download the GeoJSON files from `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/<name>.geojson`: `ne_110m_land` for the whole world, `ne_50m_land` for a continent, `ne_10m_land` for a coast or an island, with the matching `rivers_lake_centerlines` and `lakes` files. Read them; never run anything downloaded.

Trace once and keep the result beside the script, as `examples/kit/eighty-days-coast.json` is kept. `trace(file, bounds, { reach })` drops every point that lies within `reach` degrees of a straight line between its neighbours. Use about the degrees that one unit of the sheet covers: 0.2 for the world across 930 units, 0.04 for India across 440. `islands` drops land smaller than that many square degrees, and `names` keeps only the rivers named. To try a reach from the command line, run `node tools/kit/map.js FILE.geojson WEST,SOUTH,EAST,NORTH REACH`.

Then make a projection for the box the map fills and put the traced shapes on it with `shores` and `streams`. For an inset, split the sheet with `geography.panels`, make a projection for each panel and pass its `panel(...)` box to `shores` and `streams`. Name the panels in `places.regions` so the reader can frame them. A route that jumps from one panel into another needs a passage with `break` in place of `via`.

## Family trees

Write people row by row, oldest first. Within a row they stand in the order written, so a couple who share a row must be written one after the other. A marriage across generations, such as Dorothea and Casaubon, is a `marry` between two rows: its mark sits halfway between them. Run the script and read `crossings`. Reorder a row and run it again until the list is empty or as short as the book allows. Use the corners that a short row leaves for `annotations`.

## Limits and traps

- A measured map with an engraving has the same 320 KiB allowance as a section. The library allows 48 KiB for a plain land map, **128 KiB** for an illustrated land map that includes `geography.structures` or `geography.lines`, 224 KiB when it is a city plan with `"survey": true` at `"standard": 3` (`tools/build.js:plateLimit()` and `tools/review.js`), 96 KiB for a tree or timeline, 224 KiB for a diagram or star chart and 320 KiB for an elevation. Note that `tools/kit/write.js`'s `LIMIT.land` constant prints against the 48 KiB base figure even on illustrated land maps, whereas `tools/review.js` and the site builder enforce 128 KiB when structures or lines are present. A dressed person costs about 3 KB, a plain one under half a KB, a rank of a crowd about 1 KB. Save weight with crowds, plain figures or `minZoom` on small lines.
- Land maps clip roads to the land. A frame or scale bar drawn as roads over the sea does not show. Use `geography.panels` for frames and `geography.scale` for the one scale bar, which sits in the cartouche.
- At `"standard": 3` an elevation keeps the tint of every shape in all three styles, turned to blue or grey of the same lightness. An engraved dragon costs 10 to 30 KB, a person 8 to 10 KB and an emblem about 3 KB. Set `fine: false` on small ones.
- `geography.panels` lines run the full height or width of the sheet, and the coast is cut to each panel.
- **`smooth` + `rough` adds jitter, not geography:** Never wrap a sparse 20–30-point oval in `smooth(..., closed)` + `rough()` to manufacture a 100–200-vertex floating coastline, and never pass 4-point axis-aligned rectangles into `smooth`/`rough` to fabricate `land.forests` or `land.deserts`. Both `tools/review.js` and `tools/depth.js` fail over-subdivided floating blob coastlines and rectangular biome patches. For any justified sub-regional `land` sheet (see [forms.md](briefs/forms.md#map)), crop and affine-project verified polygons from the parent `land.json` rather than redrawing freehand ovals.
- `survey: true` gives a land map straight coasts and civic marks, but the library then calls it a city map. Leave it out for a map of countries.
- The atlas draws one kind of ship. Put `ships` only where that ship is right, and name the rest with sea titles.
- Static plates do not draw routes. A journey shows on the plate only as roads, rails or sea lanes drawn into `land.roads`. Sea lanes are faint: lay one three to five times, a unit apart.
- Genealogy cards are sized from their name, epithet and dates. The renderer shrinks cards that stand closer than 8 units, so `tree` keeps them apart. An annotation's text fills about three quarters of its box.
