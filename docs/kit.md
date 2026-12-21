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

### shapes.js

| Call | Draws |
| --- | --- |
| `shape(points, kind, tint, hatch)` | One filled outline. Kinds: `masonry`, `cutaway`, `interior`, `roof`, `foundation`, `water`, `glass`, `metal`, `scaffold`. Hatches: `brick`, `diagonal`, `cross`, `horizontal`, `wave`. |
| `line(points, weight, kind, minZoom)` | A stroke over everything. Kinds: `wall`, `shaft`, `deck`, `cable`, `rail`, `canal`, `guide`. |
| `stroke(points, kind, tint)` | A line drawn as a thin shape, so later shapes cover it |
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
| `flat(box, bounds)`, `conic(box, bounds)`, `polar([x, y], r, { edge, up })` | A projection fitted to a box: plain degrees for a strip of the world, Lambert's cone for a country, a view down on a pole. `p.at(lon, lat)` is a point on the sheet. |
| `scale(p, distance)` | `geography.scale` for that projection, with a true width |
| `trace(file, bounds, { reach, islands, names })` | Coasts and rivers from a Natural Earth GeoJSON file, cut to the bounds and simplified, in degrees |
| `shores(p, outlines, { box })`, `streams(p, lines, { box })` | Those outlines and rivers put on the sheet and cut to a box, for `land.coast` and `land.rivers` |
| `path(p, stops)` | A soft line through points in degrees, for roads, rails and sea lanes |
| `panel(x0, y0, x1, y1)` | The box of one panel of a sheet split by `geography.panels` |
| `range(points, { rows })`, `wood(outline, clearings)`, `town(at, { cols, rows, skip, civic })` | Short ridges along a line, a forest with clearings, a town of street blocks for `land.blocks` |

### tree.js

| Call | Gives |
| --- | --- |
| `tree({ rows, gap, couple })` | A tree whose generations stand at the y values in `rows` |
| `person(id, row, name, epithet, more)` | A card. `more` takes any node field: `house`, `major`, `note`, `locator`, `refs`, `kind`. |
| `marry(a, b, kids, more)`, `link(from, to, kind, more)` | A union whose children hang from one line; any other tie, such as `kin`, `foster` or `secret-parent` |
| `layout()` | `nodes`, `unions` and `edges` for the sheet, and `crossings`, a list of every line that crosses another or runs through a card |
| `bands(rows, labels, { half })`, `regions(bands)` | A tinted strip behind each generation, and the same strips as `places.regions` |

### board.js

Declarative mark generators for `diagram:board` plates (`tools/kit/board.js`). Each helper returns an array of valid mark objects that compose directly into `geography.spec`.

| Call | Generates |
| --- | --- |
| `correspondenceComb({ box, letters, hubs })` | Ordered letter strip along a spine with dashed missing-letter notches and routed addressee/correspondent hubs |
| `nestedFrames({ box, frames, inset })` | Concentric framed bands for stories-within-stories or nested architectural shells |
| `foldingInset({ box, title, stations, folds })` | Framed inset for non-Euclidean interiors or portal folds with threshold stations and curved cross-fold links |
| `chordWheel({ center, rx, ry, nodes, chords })` | Polar ring of stations with inward-bowed quadratic chords — reserve strictly for genuinely cyclic or interlaced structures, never a decorative wheel (see [forms.md](briefs/forms.md#board)) |

`diagram:board` marks also accept optional `lens` (string or list of strings), `hypothesis` (string or list of strings), and `when` (`{ lens, hypothesis, mode, focus, show: "only" | "hide", tint, line, weight, alpha }`). Paired with top-level `geography.hypotheses` and `geography.dynamic.presets`, one plate can toggle competing readings or isolate thematic layers cleanly across SVG and Canvas2D.

## Genealogy primitives cookbook

`atlas/render/genealogy.js` already supports rich typographic and narrative primitives beyond bare card-and-line trees:

- **Wolfean & speculative transmission edges (`edge.kind`):** Beyond `parent`, `marriage`, and `secret-parent`, use `biological`, `reclone`, `memory-transfer`, `blood-imprint`, `doppelganger`, `counterpart`, `oath`, `patronage`, and `professed` so distinct transmission channels keep distinct strokes, glyphs, legend entries, and edge lenses.
- **Visual hierarchy (`solid`, `size`, `major`):** Set `solid: true` and `size: 13..16` on anchor figures (such as Severian or Silk) so key cards read at plate scale while minor figures recede.
- **Multi-form identities (`forms`, `capsules`):** Attach `forms: [{ name, kind, context }]` (`kind` in `"name" | "alias" | "title" | "disguise" | "transformation" | "incarnation" | "identity"`, plus optional `certainty`, `refs`, `era`, `eraOrder`) to keep one person on one card across masks and offices, or group co-hosted/composite figures with a shared `capsule`.
- **Epistemic discipline (`certainty: "false-belief"`, `annotations`):** Mark narrated-but-false kinships with `certainty: "false-belief"` (excluded from vertical descent and marked `×` in the key) and use `annotations` for archival margin notes.
- **Reading-gate progressive disclosure (`eraOrder` / `eraSpan` + `dynamic.presets`):** Author era-indexed presets so readers can inspect who is known at Volume I versus after late reveals.
- **Rank-inconsistent descent:** In lineage cone views, the renderer checks signed-path consistency (`g(child) - g(parent) = 1` across direct-descent edges); on cycles or multi-generation diamond contradictions, numeric `GEN ±N` tags are automatically suppressed in favor of layout levels and a `"Rank inconsistent"` (or `"∞ Paradox return"`) notice.

### write.js and sheet.js

| Call | Does |
| --- | --- |
| `finish(sheet)` | The last line of a generator: writes the folder and `picture.svg`, and prints the plate's weight against its limit |
| `writeSheet(dir, sheet)` | Tidies the scene, checks the sheet and writes it. It refuses, and writes nothing, if an id, name, note or source (HTTP/HTTPS URL or printed citation) is missing, a place is off the sheet or on top of another, a route names an unknown stop, or an elevation leg has no passage. |
| `faults(sheet)`, `tidy(part)`, `weigh(spec)`, `picture(spec)`, `LIMIT` | The checks alone; rounding and joining strokes; the plate's bytes; the picture; base limits in KiB (`LIMIT.land` is 48 KiB; `tools/build.js:plateLimit()` and `tools/review.js` raise land maps with `geography.structures` or `geography.lines` to 128 KiB) |
| `node tools/kit/sheet.js [out.jpg]` | The contact sheet |

## A scene in eight steps

1. **Read for facts.** Work from a primary edition — a public-domain text (Project Gutenberg, Wikisource, Internet Archive) or a legally owned offline edition / private local text corpus — and list what the text fixes: how many rooms, their order and colours, what stands where, who is present at the moment you draw. Note each chapter, keep all public prose original (`<12` consecutive verbatim words from any copyrighted source), and say in the sheet's `note` what the text leaves open (see [How to draw a work](briefs/README.md#2-gather-the-evidence) for sourcing and `tools/generators/` + `STAGE` registration).
2. **Choose one moment and one cut.** A cutaway shows the inside of one building at one time. Decide the ground line, the floor levels and the order of rooms, and write them as named numbers at the top of the script: `FLOOR = 598`.
3. **Lay the rooms by arithmetic.** Compute each room's left and right edge in a loop from its width, so one change moves the rest. Never type a coordinate that another can be worked out from.
4. **Draw back to front.** Sky, far hills and town; then the building's mass (`wall`, `roof`, `tower`); then each room (`shape(..., "cutaway")`), its windows and hangings; then furniture; then people. Later shapes cover earlier ones.
5. **Furnish only what the text names.** Use `rooms` from `cutaway()` or your own room list to stand things on the right floor. One scale for everything indoors, one for everything outside.
6. **People tell the moment.** Give the two or three who matter a pose and a tint that reads against their room. Everyone else goes in a `crowd`, or plain at a small scale. Keep the middle of a room clear if the story clears it.
7. **Name and route.** Put rooms in `places.settlements`, captions in `places.titles`, small things in `places.details` with a `minZoom`. Give every leg of every route a passage with a `via` bend through a doorway, or the reader's trail cuts through walls. Each route needs `refs` into the book's `sources`.
8. **Write, look, redraw.** End with `finish(module.exports)`. Open `picture.svg` and judge it as a hostile art director would: does it read at thumbnail size, is anything generic, does anything contradict the text, is any corner empty or crowded? Redraw at least four times.

A map follows the same steps with a projection instead of a floor plan, and a tree with generations instead of floors.

The sheet writer accepts HTTP and HTTPS addresses and printed citations. For an unlinked edition, give the author, title, edition and passage, as in `H. G. Wells, The War of the Worlds (1898), II.10, The Epilogue`. A middle dot can also separate the title from the locator. Each list has its own numbering. When `geography.sources` is supplied, the writer uses that list for the sheet. Keep book references in the order their route and visit indices expect.

## Real ground

Coasts and rivers come from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain. Download the GeoJSON files from `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/<name>.geojson`: `ne_110m_land` for the whole world, `ne_50m_land` for a continent, `ne_10m_land` for a coast or an island, with the matching `rivers_lake_centerlines` and `lakes` files. Read them; never run anything downloaded.

Trace once and keep the result beside the script, as `examples/kit/eighty-days-coast.json` is kept. `trace(file, bounds, { reach })` drops every point that lies within `reach` degrees of a straight line between its neighbours. Use about the degrees that one unit of the sheet covers: 0.2 for the world across 930 units, 0.04 for India across 440. `islands` drops land smaller than that many square degrees, and `names` keeps only the rivers named. To try a reach from the command line, run `node tools/kit/map.js FILE.geojson WEST,SOUTH,EAST,NORTH REACH`.

Then make a projection for the box the map fills and put the traced shapes on it with `shores` and `streams`. For an inset, split the sheet with `geography.panels`, make a projection for each panel and pass its `panel(...)` box to `shores` and `streams`. Name the panels in `places.regions` so the reader can frame them. A route that jumps from one panel into another needs a passage with `break` in place of `via`.

## Family trees

Write people row by row, oldest first. Within a row they stand in the order written, so a couple who share a row must be written one after the other. A marriage across generations, such as Dorothea and Casaubon, is a `marry` between two rows: its mark sits halfway between them. Run the script and read `crossings`. Reorder a row and run it again until the list is empty or as short as the book allows. Use the corners that a short row leaves for `annotations`.

## Limits and traps

- The library allows 48 KiB for a plain land map, **128 KiB** for an illustrated land map that includes `geography.structures` or `geography.lines` (`tools/build.js:plateLimit()` and `tools/review.js`), 96 KiB for a tree or timeline, 224 KiB for a diagram or star chart and 320 KiB for an elevation. Note that `tools/kit/write.js`'s `LIMIT.land` constant prints against the 48 KiB base figure even on illustrated land maps, whereas `tools/review.js` and the site builder enforce 128 KiB when structures or lines are present. A dressed person costs about 3 KB, a plain one under half a KB, a rank of a crowd about 1 KB. Save weight with crowds, plain figures or `minZoom` on small lines.
- Land maps clip roads to the land. A frame or scale bar drawn as roads over the sea does not show. Use `geography.panels` for frames and `geography.scale` for the one scale bar, which sits in the cartouche.
- `geography.panels` lines run the full height or width of the sheet, and the coast is cut to each panel.
- **`smooth` + `rough` adds jitter, not geography:** Never wrap a sparse 20–30-point oval in `smooth(..., closed)` + `rough()` to manufacture a 100–200-vertex floating coastline, and never pass 4-point axis-aligned rectangles into `smooth`/`rough` to fabricate `land.forests` or `land.deserts`. Both `tools/review.js` and `tools/depth.js` fail over-subdivided floating blob coastlines and rectangular biome patches. For any justified sub-regional `land` sheet (see [forms.md](briefs/forms.md#map)), crop and affine-project verified polygons from the parent `land.json` rather than redrawing freehand ovals.
- **Illuminated-folio `elevation` plates vs. flat clipart:** Top reference elevations (`beowulf`, `yggdrasil`, `xibalba`) use the same `atlas/render/elevation.js` renderer and `tools/kit/shapes.js` primitives without special engine modes: they set `horizon: 958` (pushing the rigid groundline off-canvas) and omit flat `strata` bars, painting full-bleed atmospheric skies, overlapping curved mountain or cloud ridges, and carved subterranean strata across `0..1400 × 0..960`. Build depth back-to-front with dark-ground chiaroscuro, `shade(tint, k)` three-value (light/mid/shadow) facets, `hatch` textures, 5–6 cohesive pigment families, and `smooth()` / `ribbon()` organic curves for creatures, waves, and trees (using `200–300 KiB` of the `320 KiB` plate budget when a layered world merits real illustration density). Never ship flat horizontal rectangle bands, lollipop circle-on-stick tree rows, sawtooth zigzag icicles, or cloned geometric stick creatures.
- `survey: true` gives a land map straight coasts and civic marks, but the library then calls it a city map. Leave it out for a map of countries.
- The atlas draws one kind of ship. Put `ships` only where that ship is right, and name the rest with sea titles.
- Static plates do not draw routes. A journey shows on the plate only as roads, rails or sea lanes drawn into `land.roads`. Sea lanes are faint: lay one three to five times, a unit apart.
- Genealogy cards are sized from their name, epithet and dates. The renderer shrinks cards that stand closer than 8 units, so `tree` keeps them apart. An annotation's text fills about three quarters of its box.
