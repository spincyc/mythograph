# Mythograph map specifications

Start with [Heron Island](../examples/island.json). It is a complete, standalone version 1 map. For authoring workflow, form selection, and procedural helpers, see [AGENTS.md](../AGENTS.md), [How to draw a work](briefs/README.md), [The forms](briefs/forms.md), and [The drawing kit](kit.md). Run the following command from the repository root, then open `.scratch/island.html`.

```sh
node tools/build.js --spec examples/island.json --out .scratch/island.html
```

The same command accepts a collection of maps. The Coast Pilot example uses a [collection](../examples/collection.json) and [separate engine settings](../examples/custom-engine/). To see how the layers fit together, edit a coordinate in the [Glass Sound manifest](../examples/sound/map.json), rebuild and open the result.

```sh
node tools/build.js --spec examples/collection.json --engine examples/custom-engine --out .scratch/coast.html
```

## One map

Only `version`, `id` and `name` are required. This example uses a reusable harbor position in a coastline and a settlement. Moving the anchor moves both. It also moves the endpoint of any route that visits the town.

```json
{
  "version": 1,
  "id": "haven",
  "name": "North Haven",
  "anchors": { "harbor": [860, 440] },
  "land": {
    "coast": [[[300, 300], [680, 250], "harbor", [700, 700], [260, 580]]]
  },
  "places": {
    "settlements": {
      "Haven": { "at": "harbor", "major": true },
      "The Mill": [430, 370]
    },
    "regions": { "Harbor": [615, 290, 450, 300] }
  },
  "books": [
    {
      "title": "Homecoming",
      "routes": [{ "name": "Vale", "stops": ["Haven", "The Mill", "Haven"] }]
    }
  ]
}
```

The reader derives book controls, group filters, comparisons, the search index, style previews and export choices from the compiled data. A map can have no journeys, or just one traveler. Omitted sections use empty defaults. Use UTF-8 JSON with unique keys. Omit optional fields instead of assigning null.

| Map field | Meaning |
| --- | --- |
| `version` | The number 1 |
| `id` | Stable output directory and command-line selector. Start with a lowercase ASCII letter and use lowercase letters, digits and hyphens. |
| `name` | The map name, displayed inside the reader |
| `title`, `author`, `category` | Library card metadata. Title defaults to name. Category defaults to the engine setting. |
| `preview` | Crop for the card thumbnail and style samples. Defaults to the entire grid. |
| `layout` | An optional named framing profile. The default engine supplies `standard`, `dense` and `urban`. |
| `kind` | One short word with a capital, such as `Family`, `Relations`, or `Cutaway`, for the tab and the library card. Give it where the way the sheet is drawn says another word, or where a work has several sheets of one form. |
| `tier` | Four-tier canonical artifact hierarchy: `"timeline"` (Tier 1, always first), `"atlas"` (Tier 2), `"relations"` (Tier 3), or `"structure"` (Tier 4), plus transitional legacy `"canonical"`. Controls collection sheet order in `discoverMaps()`. `"speculative"` is disallowed. |
| `former` | The titles of the volumes that the sheet had before it was drawn again, in their old order. Old shared links count positions in this list. |
| `companion` | For a sheet that illustrates one research group’s works, the group ID, such as `narnia`. Those works name the sheet and their volume with `sheet` and `book` in their records. When a single work occupies several volumes all marked `"unit": "part"`, omit `book` to open the whole work. The sheet needs no timeline and stays out of the reviewed collection register and the taxonomy. |
| `anchors` | A dictionary of names to coordinate pairs |
| `geography` | A chart description, or a path to a JSON document containing one |
| `land`, `places` | An object, a JSON path, or an ordered array mixing both |
| `passages` | An array of connectors or a JSON path to that array |
| `books` | An ordered array of volume objects or paths to volume documents |
| `levels` | Optional elevation-only level catalog object or JSON path (cannot appear in both map and `geography`). |
| `allLevels` | Optional elevation-only boolean enabling all levels in static renders and initial reader state. |

## Collections and reusable fragments

A collection is an object such as `{"version":1,"maps":["island.json","sound/map.json"]}` or, as in the default [data/collection.json](../data/collection.json), a glob `"maps":"*/map.json"` that discovers directories by their `STAGE` file (`live`, `beta`, `wip`, `note`, `off`; see `make status`). Each array entry can also be a complete map object. Paths are relative to the containing document, must end in `.json`, and stay within that document's directory tree. A standalone map directory is portable with its referenced files. Files absent from the manifest have no effect.

The order of `maps` determines the library order. Maps with the same title share a card, use one category and expose separate sequences. The first map supplies the cover and author. Give distinct sequences under a shared title different names. Within a sequence, keep book titles unique.

For `land`, shape lists from successive fragments append in order. For `places`, dictionaries merge by name. Duplicate names within the same dictionary and conflicting settlement and estimated stop names fail the build. A region can share a name with a settlement. See the [shoreline file](../examples/sound/shores.json) used alongside an inline forest in [the manifest](../examples/sound/map.json).

## Coordinates and geography

A point is `[x,y]` on a 1,400 × 960 design grid. The origin is at the upper left. A box is `[left,top,width,height]` inside that grid with both dimensions at least 1. The grid is independent of image resolution. Shape vertices can extend up to 1,400 units beyond the frame for clipping. Location points, route bends and boxes stay inside. Point references are strings naming an anchor. Anchors themselves are literal coordinate pairs.

- `geography.chart` defaults to `land`. Optional `note` and `sources` supply the geography notes and HTTP or HTTPS links. A source with no page to link can be a printed citation such as `Jack Vance, The Eyes of the Overworld (Ace, 1966), chapter 4`, which the reader shows as plain text. Set `allEstimated` to true when every location is approximate.
- On `land`, `stars`, and `elevation`, optional `overlays` declares toggleable world-phenomena layers (`[{ "id", "label", "note?", "defaultOn?", "kind"?: "current"|"barrier"|"fault"|"front"|"zone"|"route"|"annotation", "color?", "dash?", "lines"?: [{ "points", "width?", "dash?", "opacity?", "closed?", "smooth?", "label?", "minZoom?" }], "polygons"?: [{ "points", "fill?", "stroke?", "width?", "dash?", "opacity?", "hatch"?: "diag"|"cross"|"horiz"|"vert"|"dots", "smooth?", "label?", "minZoom?" }], "markers"?: [{ "at", "label?", "kind?", "color?", "r?", "minZoom?" }] }]`) so the base plate stays strictly reference-only while dynamic phenomena (currents, Canopy, battlefronts, barriers, zones) toggle cleanly on top.
- On `land`, `compass` and `cartouche` are points; `compass` always draws north-up. For a map with north elsewhere leave it out and draw a rose of the kit with `turn` (-90 puts north at the left; `north(x, y, r, turn)` places its N). Set `night: true` for a moonlit version of Parchment with blue land and water, pale lettering and dark outlines on the illustrated scenes. Ink and Relief keep their usual colours. `ships` contains `[x,y]` or `[x,y,scale]` tuples. `symbolScale` scales hills and trees. `climate` sets the relief latitude profile (`north` default, `south`, `bipolar`, or `none`). Set `survey` to `true` for real-world or urban survey maps (preserves exact straight coastlines/quays/squares, suppresses fantasy meadow grass and pine stamping, and uses civic markers). Set `polar` to `true` on polar-projection maps (such as Arrakis) to draw a polar azimuthal graticule rosette (`POLAR INDEX`) instead of an upward-pointing north compass rose. Optional `scale` supplies `{ "label": "200 mi", "units": "mi", "width": 110 }` for an engraved scale bar. `boundaries` contains polylines. Panel diagrams can supply increasing separator positions such as `"panels":{"x":[466,933],"y":[480]}`. Define the panel boxes in `places.regions` for route fitting.
- On a `stars` chart, provide a `core` point and optionally `arms` (polylines), `lanes` (hyperlane/corridor splines: raw polylines or `{ "points", "kind": "hyperlane"|"corridor", "name", "minZoom" }`), `orbits` (planetary, lunar, or zone orbital ellipses), `belts` (annular debris/asteroid bands), `scale`, and `bodies` (rendered celestial spheres and ringed worlds with `kind` in `star`, `terrestrial`, `gas`, `ringed`, `ice`, `moon`, `dwarf`, plus optional `tint`, `rings`, `name`). Settlements represent systems, worlds and other charted objects. Use the same names for journey stops. A star chart accepts no nonempty land features. See [the Settled Galaxy](../data/sun-eater/geography.json).
- On an `elevation` chart (vertical architectural cross-sections, towers, or stacked tiers), provide optional:
  - `horizon` (sky/ground y-coordinate) and `axis` (vertical altitude ruler with labeled `ticks`),
  - `strata` (horizontal zone/tier bands `{ "top", "bottom", "left?", "right?", "label?", "kind?", "tint?" }` with `kind` in `sky`, `cloud`, `tier`, `ground`, `subterranean`),
  - `structures` (crisp un-subdivided architectural polygons `{ "points", "kind?", "hatch?", "tint?", "curve?" }` with `kind` in `masonry`, `cutaway`, `interior`, `roof`, `foundation`, `water`, `glass`, `metal`, `scaffold`, or one without an outline: `facet` (a tinted plane), `shade` (a shadow), `glow` (a pool of light) and `pen` (a stroke of the pen), `hatch` in `none`, `horizontal`, `diagonal`, `cross`, `brick`, `wave`, and optional `curve` in `-400..400` specifying a quadratic arc sagitta on horizontal spans—positive arches upward, negative bows downward; `soft: true` draws a curve through the points and keeps every corner sharper than 62 degrees; `of` names the journey, single stop `visit.id`, or volume a mark or caption belongs to, or a list of them: when a reader chooses that journey/stop on a sheet with `"standard": 3`, the plate turns pale and only the marks and captions belonging to the active journey/stop keep their colour),
  - `lines` (polylines or `{ "points", "kind?", "weight?", "minZoom?", "name?" }` with `kind` in `wall`, `deck`, `shaft`, `cable`, `canal`, `rail`, `guide`),
  - `clouds` (`[x, y, scale?, foreground?]` or `{ "at", "scale?", "foreground?" }`; `foreground: true` draws mist in front of structures),
  - `vessels` (either legacy `[x, y, scale?]` tuples or object form `{ "at", "scale?", "kind?", "flip?" }` with `kind` in `dirigible`, `skiff`, `ship`, `locomotive`, `cutter`, `submersible`),
  - `objects` (declarative architectural and mechanical engravings `{ "kind", "at", "scale?", "flip?", "tint?", "minZoom?", "label?" }`; all 26 architectural kinds: `house`, `rowhouse`, `villa`, `palace`, `cathedral`, `rotunda`, `colosseum`, `pavilion`, `bathhouse`, `factory`, `foundry`, `lighthouse`, `watchtower`, `crane`, `dock`, `aqueduct`, `bridge`, `clockwork`, `rig`, `sensor`, `conservatory`, `statue`, `observatory`, `grove`, `bazaar`, `ruin`, plus all 6 vessel kinds `dirigible`, `skiff`, `ship`, `locomotive`, `cutter`, `submersible`),
  - `levels` (inline object or JSON path: `{ "label?", "description?", "levels": [{ "level", "code?", "name", "canonical?", "yTop", "yBottom", "xLeft", "xRight", "summary?", "objects?" }] }` for stacked multi-tier cutaways such as all 64 Ringdoms of *The Tower of Babel*),
  - `allLevels` (boolean controlling whether non-canonical/supplementary levels render by default; precedence is CLI `--all-levels` > map `allLevels` > `geography.allLevels` > engine `elevation.allLevels` > `false`),
  - plus `cartouche`, `scale`, and `panels`. An elevation chart accepts no nonempty land features.
- On a `genealogy` chart (two-layer pedigree & ontological lineage diagrams: structural bloodlines/unions/breeding/cloning/divine descent plus toggleable ontological/temporal overlays for fusions, riding, identity capsules, reincarnation, and bootstrap paradoxes), provide:
  - `houses` (`[{ "id", "name", "color?", "badge?", "note?" }]`) and `bands` (`[{ "id?", "label", "left"|"x", "right"|"w", "top"|"y", "bottom"|"h", "kind"?: "world"|"house"|"era"|"realm"|"generation"|"program", "tint?" }]`),
  - `nodes` (`[{ "id", "name", "at", "kind"?: "person"|"god"|"composite"|"clone"|"ai"|"lineage"|"paradox"|"animal"|"artifact", "house?", "world?", "dates?", "epithet?", "aliases?", "forms?", "routeNames?", "locator?", "era?", "generation?", "eraOrder?", "eraSpan?", "eraOrders?", "faction?", "activeForms?", "capsule?", "status"?: "canonical"|"inferred"|"disputed"|"erased", "major?", "solid?", "size?", "minZoom?", "w?", "h?", "note?", "refs?" }]`; shared `capsule` IDs enclose same-person identity cards inside one dashed horizontal capsule),
  - `unions` (`[{ "id?", "partners": [nodeId, ...], "at?", "busY?", "drops?", "legs?", "bridge?", "color?", "weight?", "kind"?: "marriage"|"liaison"|"breeding"|"secret"|"incest"|"crossworld", "dates?", "label?", "pinLabel?", "children?", "certainty?", "note?" }]`),
  - `edges` (`[{ "from", "to", "kind"?: "parent"|"biological"|"adoptive"|"foster"|"marriage"|"liaison"|"secret-parent"|"eugenics"|"clone"|"reclone"|"memory-transfer"|"blood-imprint"|"doppelganger"|"counterpart"|"oath"|"patronage"|"professed"|"composite"|"possession"|"reincarnation"|"identity"|"substitution"|"ancestor"|"kin"|"bond"|"time-loop"|"bootstrap"|"world-split"|"divine"|"creation"|"recursive-liaison", "layer"?: "structural"|"overlay", "label?", "pinLabel?", "crossRow?", "dotted?", "via?", "certainty"?: "canonical"|"inferred"|"disputed"|"false-belief", "curve?", "minZoom?", "note?" }]` — non-genealogical `mentorship` edges are disallowed; cycles and self-loops are supported for time-travel bootstrap paradoxes; resting plates display compact glyph medallions and reveal full captions on hover or when `edgeLabels` is enabled),
  - A node can use its house colour as the card background with `solid: true`. Set `size` between 11 and 18 for a larger name. A union with `bridge: true` runs horizontally through its `at` point above or below the partners, turning at right angles to meet their cards. An edge can use `dotted: true` for a second kind of broken line.
  - Optional `vignettes` add illustrations behind the family on the atlas. They disappear when the reader rearranges the cards. Each has a `name`, `note`, `locator`, `refs` and a list of `marks` in drawing order. Use a board-style `path` with `fill` or `stroke` and optional `weight` and `dash` (a pair of stroke and gap lengths). Set centred `text` at a baseline point `at` with `size` from 11 to 48 and optional `italic`, `spacing` and `fill`. Colours take hex values or the style’s `pen`, `paper`, `trim` or `card`. See [the two houses](../data/wuthering-heights/geography.json).
  - To emphasize a couple, set the union’s `color` (hex, ignored in Ink) and `weight` (partner stroke width from 1 to 8). Use a dashed `bond` edge with a pinned label for a tie outside the family, such as blackmail in [Middlemarch](../data/middlemarch/geography.json).
  - optional `keyLabels` (`{ "possession?", "substitution?" }`), the book's own word for those two validated key entries (such as "riding" in the Solar Cycle or "succeeds" for an office; other transmission edge kinds use built-in renderer labels),
  - at [`"standard": 3`](kit.md#sheetsgenealogyjs) the tree is an engraved plate: no type under 11, a key made from the kinds that are drawn, and links with `minZoom` above 1 shown only as arcs when a person is chosen. A union may then give `drops`, the bends of the line to each child in the order of `children`, and `legs`, the bends from each partner in the order of `partners`. An optional `form` says how the plate is composed: `{ "kind": "bands" }`, `"facing"` or `"fan"`. A fan may add `rings`, faint ovals behind the cards, each as `[x, y, rx, ry]`,
  - optional `dynamic` (`{ "eras?", "lenses?", "presets?" }`) for era-gated progressive disclosure and edge-channel lenses (see [kit.md](kit.md#genealogy--relations-primitives-cookbook)),
  - optional `annotations`, `cartouche`, `subtitle` for the title box, and `panels`. All `nodes` auto-register as routable stops for lineage/paradox traces without double-labeling. On a companion genealogy the Explorer lists each book’s routes as tours. Selecting one returns to the full tree and numbers the cards in tour order. Accepts no nonempty land features. See [The Winden Knot](../data/dark-genealogy/geography.json) and [The Solar Cycle · Genealogy](../data/solar-cycle-genealogy/geography.json).
- On a `timeline` chart (five-archetype chronological engine powered by shared deterministic layout in `atlas/render/timeline-layout.js`), provide:
  - `archetype` (`"chronicle"` | `"braid"` | `"clock"` | `"warp"` | `"cycle"`) and `calendar` (dating system note),
  - coordinate projectors: `scale` (`{ "unit?", "xLeft?", "xRight?", "breakGap?", "segments": [{ "id?", "t0", "t1", "weight?", "mode"?: "linear"|"log", "logKnee?", "breakAfter?" }] }` for exact monotonic piecewise-linear/log projection with `//` breaks), `clock` (`{ "t0", "t1", "stepMajor?", "stepMinor?", "format"?: "HH:MM"|"day", "prologue?", "phases?", "chimes?" }` for synchronized single-day/short-window clocks), `warp` (`mode: "dilation"` with dual `axisA`/`axisB` scales + `correspondences` membrane bands/portals + optional `timelessTrack`; or `mode: "narrative"` with 2D `readingScale` × `storyScale` Story Curves), and `cycle` (`{ "period?", "closedLoop?", "topChannelHeight?", "bottomChannelHeight?" }` for dedicated upper/lower temporal-jump highway channels),
  - `axis` (`{ "y?", "xLeft?", "xRight?", "label?", "measures?", "ticks": [{ "x?"|"t?", "segment?", "label", "sublabel?", "major?", "break?" }], "secondaryTicks?" }`; `measures` says in the key what a step along the ruler means, see [one clock](briefs/forms.md#one-clock)),
  - `eras` (`[{ "id?", "label", "shortLabel?", "dates?", "t0?"|"xLeft?", "t1?"|"xRight?", "segment?", "yTop?", "yBottom?", "tint?", "kind"?: "era"|"cycle"|"epoch"|"apocalypse"|"dilation"|"mythic"|"contested"|"prologue" }]`),
  - `tracks` or braid `regions` (`[{ "id", "label", "sublabel?", "axisId?", "weight?", "yTop?", "yBottom?", "xLeft?", "xRight?", "tint?", "kind"?: "world"|"thread"|"faction"|"realm"|"personal" }]`),
  - `ribbons` and `sessions` (for `braid` StoryFlow converging/diverging character ribbons and co-located scene pills), and `synchronies` (for `clock` vertical simultaneous-moment pillars),
  - `spans` (`[{ "id?", "label", "track?", "t0?"|"x0?", "t1?"|"x1?", "t0Range?", "t1Range?", "segment?", "y?", "h?", "kind"?: "reign"|"war"|"voyage"|"hibernation"|"lifespan"|"era"|"cycle"|"location"|"quest"|"exile"|"dilation", "books?", "tint?", "note?", "locator?", "refs?", "minZoom?" }]` — interval-packed into non-overlapping sub-lanes with optional Priestley fuzzy uncertainty wings and cited `locator`/`refs`),
  - `events` (`[{ "id", "name", "at?"|"t?", "tRange?", "tAlt?", "altDate?", "order?", "orderSegment?", "segment?", "prologue?", "date?", "era?", "track?", "theater?", "lod?", "place_ids?", "mobilePlace?", "kind"?: "milestone"|"apocalypse"|"birth"|"death"|"jump"|"convergence"|"divergence"|"battle"|"discovery"|"revelation"|"paradox", "certainty?", "books?", "major?", "minZoom?", "offset?", "note?", "locator?", "refs?" }]` — `place_ids[]` links every event 100% to Tier 2 map locations for side-by-side reader highlight; `lod` (`0..4`) and `minZoom` drive 3-tier semantic zoom resolution; `books[]` powers volume dimming via `focusActiveBooks`),
  - `links` (`[{ "from", "to", "kind"?: "causal"|"time-jump"|"time-loop"|"world-hop"|"divergence"|"convergence"|"retrograde"|"hibernation"|"bootstrap"|"foreshadow", "label?", "shortLabel?", "channel"?: "top"|"bottom"|"inline", "method?", "via?", "curve?", "certainty?", "books?", "minZoom?", "note?", "locator?", "refs?" }]`),
  - `dynamic` (`{ "defaultProjection?", "projections"?: ["story"|"reading"|"reading-2d"|"theaters"|"volumes"|"characters"|"curve-2d"|"dual"|"clock-a"|"clock-b"|"overlay"], "projectionLabels"?: { "<projection>": "<label>" }, "theaters"?: [{ "id", "label", "color?" }], "timeUnit?", "playheadLabel?", "bookOrder?", "actors?", "presets?" }`) powers multi-axis 2D projection switching on Tier 1 timelines,
  - at [`"standard": 3`](kit.md#sheetstimelinejs) a structured timeline is an engraved archival chart in the shared Chronicle / Blueprint / Ink styles. The layout sets positions cleanly, an event dated outside its era is an error, and `major` links draw heavy. Axis-less painted timelines (`picture` mode with freehand `path` and `structures`) are **retired** for new/refactored Tier 1 sheets (engine support remains solely for non-refactored legacy sheets).
  - optional `annotations`, `cartouche`, and `panels`. All `events` auto-register at their exact projected `at` coordinates as routable stops for per-volume character lifelines. Accepts no nonempty land features. See [The 33-Year Cycles](../data/dark-timeline/geography.json), [Ulysses · Timeline](../data/ulysses-timeline/geography.json), [The Broken Earth · Timeline](../data/broken-earth-timeline/geography.json), and [Reading the diagrams](representations.md).
- On a `diagram` chart (fifteen-archetype analytical diagram engine powered by the shared `AtlasScene` declarative SVG/Canvas2D command stream in `atlas/render/diagram-00-scene.js` and `atlas/canvas/diagram.js`), provide:
  - `archetype`: one of the 14 structured analytical archetypes (`"matrix"` | `"flow"` | `"cosmology"` | `"epistemic"` | `"faction-board"` | `"phase-space"` | `"mandala"` | `"cast-hierarchy"` | `"itinerary"` | `"ledger"` | `"testimony"` | `"forks"` | `"score"` | `"concordance"`) or `"board"` (mark-based bespoke composition, preferred for new work — see [Boards](#boards) and [forms.md](briefs/forms.md#board)),
  - `spec`: for structured archetypes, a plain JSON data payload consumed by the matching registered builder in `atlas/render/diagram-01-matrix.js` through `diagram-14-concordance.js`; for `"board"`, an ordered list of marks handled by `atlas/render/diagram-15-board.js` and `engine/board.js`,
  - optional `subtitle`, `kicker`, `edition`, `preferDark` (boolean — defaults the reader and thumbnail to the dark **Obsidian** theme when `true`), `stops` (`[{ "name", "at", "major?", "note?" }]` auto-indexed for global search without double-labeling), `legend`, `hypotheses` (on `board`: `[{ "id", "label", "group?", "note?", "default?", "locator?", "refs?" }]`), `dynamic` (`modes`, `defaultMode`, `scrubber`, `lenses`, `presets`, `clickAction`, `eras`, `narratorMask`, `controls`, `eraShifts`, `trajectories`), `annotations`, `cartouche`, and `panels`. Accepts no nonempty land features. See [Ulysses · Schema Matrix](../data/ulysses-matrix/geography.json), [Malazan · Warrens & Deck of Dragons](../data/malazan-cosmology/geography.json), [Dark · 33-Year Triquetra](../data/dark-mandala/geography.json), and [Reading the diagrams](representations.md).

### Evidence for people and events

The collection may supply `citations`, a list or JSON path with one `{url, type, label}` item per annotated URL. Types are `primary`, `research` and `secondary`. The reader includes entries matching sources in the selected sheets.

A timeline’s optional `chronology` object gives a `basis`, an `uncertainty` note, optional `travel` instructions and `refs`. A `locator` names a chapter, episode or identifiable scene. References on chronology notes, nodes, events and links are distinct zero-based indices into the sheet’s `geography.sources`. A book route has its own indices into that book’s sources. The reader shows the entire work even when selections dim unrelated scenes.

Give a single person one node when only the name changes. Each ordered item in `forms` has `name`, `kind` and `context`, plus optional `certainty`, `refs`, `era` and `eraOrder`. Choose `name`, `alias`, `title`, `disguise`, `transformation`, `incarnation` or `identity`. Supply `certainty` for a disputed or inferred identification. A form can have its own `refs`, otherwise its evidence is the node’s. See [Dancer and Cotillion](../data/malazan-genealogy/geography.json).

Only a unique name, an exact spelling in `routeNames`, or an explicit canonical `identity` edge connects a traveler to another map identity. Keep separate cards for distinct hosts, clones and substitutes. Use `ancestor` when generations intervene and `kin` for relatives outside a parent-child line. `substitution` records one person replacing another. A list of aliases informs search and never merges travelers by itself.


### Keys into sources

A sheet built from [`sources/`](sources.md) repeats the ids and evidence of its records. A reader can then join two sheets without comparing names. All these fields are optional.

| Field | Where | Value |
| --- | --- | --- |
| `entity_id` | nodes, routes, `dynamic.actors`, clickable board marks | The id of a person, power or group. A list of ids when a route or a mark stands for several. |
| `place_ids` | events | Places where the event happens. The main place comes first. |
| `mobilePlace` | standard 4 events | A vessel can have a fixed mark on a section and drift out of view. Use `{ id, label, at }` to keep its name and locate it on the chart. Both its `id` and the distinct place `at` must be in `place_ids`. Links in both directions use the position for that event. |
| `roles` | events | Entity id to role, for people the event is about but who are not there: `subject`, `teller`, `descendant` or `mentioned`. Those on stage are in `actors`. |
| `places.ids` | `places` | Place name, as drawn, to place id. |
| `places.told` | `places` | Caption, as drawn, to the position where its record is first told, or to a volume alone when only that is known. |
| `places.about` | `places` | Printed name to what a click on it opens: `{ stop }`, a stop of a tour; `{ place }`, the drawn place it speaks of; or `{ note, locator, told, holds }`, what the sources say of it and the drawn places inside it. The build writes it from the sources. |
| `refs`, `locator` | unions and edges | As on a node: indices into `geography.sources`, and the chapter or page. |
| `told` | nodes and their `forms`, unions, edges, events, clickable board marks, `visits` | `{ from, through }`: where the book tells it, as positions such as `crown-of-shadows/ch38`. `through` is left out when it equals `from`. |

The build writes `told` and `places.told` from the citations. [The source layer](sources.md#where-a-thing-is-told) defines them. They describe the book, and the reader does not use them.

### Terrain and labels

Land features are arrays of shapes. Polygons use at least three vertices and close automatically. Polylines use at least two. The renderer clips inland features to the coast. A map with no coastline uses full-sheet land.

| Field | Shape or value |
| --- | --- |
| `land.coast`, `land.lakes`, `land.forests` | Arrays of polygons. `coast` and `lakes` also shape terrain relief tapering and lake basins. |
| `land.deserts`, `land.marshes` | Arrays of biome polygons. Both shape terrain relief (arid dunes/ocres vs. flattened wetlands) and render vector biome textures. |
| `land.rivers`, `land.ridges`, `land.hills` | Arrays of polylines. All three drive shaded relief generation (`ridges` alpine spines, `hills` rolling uplands, `rivers` carved valleys). |
| `land.roads` | Array of polylines or `{ "points", "kind", "minZoom", "name" }`. Kinds are `highway`, `road`, `track`, `avenue`, `street`, `lane`, `rail`, `tram`, `canal`, `wall`, and `sealane`. |
| `land.blocks` | Optional array of urban district, civic footprint, or cemetery polygons `{ "points", "kind", "hatch", "minZoom" }`. |
| `geography.structures`, `geography.lines` | Optional [illustrations](kit.md#parts) using the polygons and strokes of an elevation chart. They draw above land and water, beneath labels and journeys. The terrain switch hides both lists. |
| `places.settlements` | Name to a point, an anchor, or `{"at":[x,y],"offset":[dx,dy],"major":true,"minZoom":1,"kind":"capital"}`. Offset defaults to `[9,4]`. Negative horizontal offsets place text to the left. Optional `minZoom` hides lower-tier addresses until zoomed in. Optional `kind` selects a semantic emblem (`capital`, `city`, `town`, `village`, `fortress`, `port`, `ruin`, `temple`, `camp`, `pass`, `battlefield`, `landmark`, or `cross` for a mark in red ink on a chart inside the story; a town and a village are plain dots). Set `kind: "illustrated"` when the terrain drawing already marks the place. Hiding terrain restores its marker. The compact tuple form is `[x,y,dx,dy]` with optional `major` (`0`/`1`), `minZoom`, and `kind`. |
| `places.estimates` | Name to a point, an anchor, or `{"at":[x,y],"minZoom":6}`. These sites receive dashed badges on journeys. Each shows its dashed ring and name from a zoom of 2.15, or from its own `minZoom`. |
| `places.titles` | Name to a point, an anchor, or `{"at":[x,y],"angle":0,"size":18,"kind":"sea"}`. Angle, size and kind are optional. The compact form is `[x,y,angle,size]` with an optional final kind. Kinds are `river`, `sea`, `forest`, `range`, `plain`, `desert`, `marsh`, `polity`, `arm`, `nebula`, `region`, `tier`, `chamber` and `warning`. `plain` is a topographic plain/lowland kind (mixed-case italic trim lettering, like `range` and `desert`). A `warning` uses red italics in colour and black italics in Ink. Omit kind for an upright uppercase political or general heading. At `"standard": 3` a title with a kind may also give `along`, a line of 2 or more points that it follows, and `wrap`, the most letters in one line. |
| `places.details` | Optional dictionary of progressive zoom-gated minor landmarks: `[x, y, minZoom?, kind?]` or `{"at":[x,y],"minZoom":2.0,"kind":"town","offset":[dx,dy]}`. Kinds are `town`, `village`, `fort`, `ruin`, `port`, `bridge`, `pass`, `landmark`, `station`, and `battlefield`. |
| `places.within` | Optional containment dictionary mapping a child stop name to a parent area stop name (e.g. `{"Drassil":"FornForest"}`). Contiguous visits between parent and child suppress artificial back-and-forth legs and draw a soft dashed presence ring. Cyclic chains are rejected. |
| `places.regions` | Name to a box. The reader generates a region menu and the exporter creates a sheet for each region and style. |

At `"standard": 3` a land map is drawn with more care. Coasts and rivers are used as given, so give them their own detail, as [`tools/kit/terrain.js`](kit.md#terrainjs) does. Rivers widen steadily to the mouth. Ranges are staggered and keep inside the frame. A name moves off a coast, river or road when there is room near its place, and no name at rest is under 11.

### Journeys and sources

A book has a `title` and a nonempty `routes` array. On a companion diagram or family tree, use `"routes": []` when the volume has no journey. Optional fields include `unit` (one of `book`, `part`, `season`, `overview`), `series` (defaults to the library title), `limits` (coverage note) and `sources` (web URLs or printed citations). Give each traveler or group a unique `name` in the book. A route’s optional `aliases` identify names used for that traveler in this volume. An overview includes the complete work and is mutually exclusive with individual parts.

Every route contains at least one place name in its `stops` array. A stop must name a settlement or estimate. Repeated stops are return visits. Use a single stop when the journey is unknown. Routes may include a `note` and `time` text. Set `"major": true` to list the main journeys first, in narrative order. Other journeys follow alphabetically. An optional hex `tint` matches the journey to a colour on the map. Combined journeys use the first specified tint in book order. Ink and dark styles keep their own palettes. When the book lists sources, include a nonempty `refs` array of distinct zero-based source indices on each route. For a timeline tour whose order is editorial, set `refs` to `[]` explicitly and document each event. Include `members` for a group, with individual or sub-group names from the same book (cycles are rejected). Use an empty array for an unnamed collective.

A passage shapes a segment without adding visits. For example, `{"from":"Haven","to":"The Mill","via":[[720,470],[580,400]],"mode":"sea"}` bends the connector and tags its travel mode (`land`, `sea`, `river`, `air`, `portal`, or `starship`). It applies in both directions unless `directed` is true. Set `names` to a list of traveler or group names to override the general path only for them. Two definitions for the same direction and selector are ambiguous and rejected.

When the narrative cuts between scenes, keep both stops and supply a passage such as `{"from":"Haven","to":"The Mill","directed":true,"break":"Chapter 4 cuts to the miller's account."}`. The nonempty explanation appears in the sheet key. Omit `via` and `mode`. A break matches exact stop names and honors `directed` and `names`. Leave out `names` to cover a group and all its members. The double bar (‖) marks the first stop after the break. Omitting the passage altogether lets the atlas infer a connector.

#### Linking to a particular visit

In [Piranesi’s torn pages route](../data/piranesi/piranesi.json#L330), the first and third stops both name the Second Northern Hall. Open `#piranesi?visit=pages%2Fdeparture` for the missing pages or `#piranesi?visit=pages%2Freturn` for the restored journal. The reader encodes the slash in each visit ID as `%2F`. Keep the ID when inserting earlier stops so existing links still reach the same scene.

A shared link names volumes and places by their titles: `#coldfire/b:black-sun-rising,when-true-night-falls/j:damien-vryce/at:jaggonath`. Two dots join a run of volumes, as in `b:first-title..last-title`, and `~2` after a place means the second visit there. `#coldfire?place=jaggonath` opens a place. Older links count volumes from zero in the order of the `books` list, as in `b2,3`. Add new volumes only at the end of that list so those links keep their meaning.

In a series a reader can choose one or more volumes, and their journeys and events light up. The reader takes the reading order from `dynamic.bookOrder` on the timeline, or else from the longest `books` list. A volume is a title that a map, a timeline or a board lists. A title that only trees use counts as a section, and so does one with `unit: "overview"`. File a route under the volume that tells it. When you add or rename a volume, run `node atlas/reader/series-check.js "<title of the collection>"`. It refuses a volume that `atlas/reader/volumes.json` does not list. A person found by a shared `entity_id` is linked across sheets even when each sheet uses another name.

To give a route these addresses, add a `visits` array with one record per stop in the same order. Each `place` must exactly match its corresponding stop. This example shows the third record with two of its companion links.

```json
{
  "id": "pages/return",
  "place": "Second Northern Hall",
  "label": "Return · reconstruction",
  "locator": "Parts Four and Five · The restored journal",
  "note": "Back in his halls, Piranesi begins to fit the pages together. The interview they reveal took place years earlier, on 15 November 2012.",
  "refs": [17, 11],
  "links": [
    { "label": "Read the Battersea interview · 2012", "hash": "#piranesi-timeline?event=pir-battersea-trap" },
    { "label": "Seven parts and the damaged journal", "hash": "#piranesi-concordance?item=j2-excised" }
  ]
}
```

- Give each visit a `route/visit` ID unique across all books and routes on the sheet. Each component starts with a lowercase ASCII letter and contains only lowercase ASCII letters, digits and hyphens.
- Supply nonempty text for `label`, `locator` and `note`. On a timeline a stop may go without a `note`, because the event itself tells what happened. Each visit needs its own nonempty `refs` array of distinct zero-based indices into the containing book’s `sources`. The route keeps its separate references.
- Optional `links` pair a nonempty `label` with a single timeline event (`#sheet?event=id`), a selectable diagram item (`#sheet?item=id`) or a stop of a tour on another sheet (`#sheet?visit=route%2Fvisit`). Use the same letter, digit and hyphen rules for all of these IDs. The [compiler](../engine/spec.js) checks the format. Run `node tools/lint-canon.js` to check destinations in the default collection. A build that omits a companion sheet hides links to it.

Routes without `visits` still support stepping through stops. Their stop numbers have no public visit URL. The reader shows visit evidence for a route from one book. When it combines the same route across several books, select the individual book to see its visit records.

## Look at it, then check it

A sheet is finished when you have seen it and the review finds nothing to fix. Run both commands from the repository root.

```sh
python tools/preview.py aeneid
node tools/review.js aeneid
```

`tools/preview.py` draws the whole sheet as the library plate shows it and prints the path of the picture, here `.scratch/preview/aeneid.png`. It needs Playwright for Python from `requirements.txt`. Give `--spec FILE` in place of a sheet ID to draw a map of your own. `--crop 500,300,420,288` enlarges that part of the 1400 by 960 grid, and `--width` sets the picture's width in pixels. `--style ink` draws another style.

`--reader` also builds the sheet's collection without relief and opens it in the reader twice: on a desk at 1360 by 900 and on a phone at 390 by 844. Add `--select` to see a selection as well, such as `node=paul_atreides` on a family tree, `event=ID` on a timeline, `item=ID` on a diagram, `visit=ROUTE/VISIT` or `journey=NAME`. The command prints each picture's path and any error the page reports.

`tools/review.js` measures the same drawing and lists what is wrong with it. It sets each line of type in the sheet's own font and checks it against everything drawn on top of it.

```text
aeneid · The Mediterranean & the Voyage to Latium · 1 thing to fix, 17 to look at

MUST FIX

  Name over another place’s mark
  Change the offset of the name, or move one of the places.
    - “LATIUM” at 262,245 covers the mark of “Pallanteum (Future Rome)” at 247,244

LOOK AT

  Place no journey visits
  Take a traveller there, name it in the sheet’s note, or make it a title or a detail.
    - 2 places: “Tenedos”, “Lavinium (Prospective)”
```

Each finding names the element and its position on the grid, then suggests a fix. Fix everything under MUST FIX: anyone looking at the sheet would see it. The command exits with status 1 while any remain. Things under LOOK AT need your judgment. Open the picture, see whether the finding holds, and fix it when it does. `--json` prints the findings for a script. `--all` lists every finding instead of the first twelve of each kind.

| Check | MUST FIX when | LOOK AT when |
| --- | --- | --- |
| Type | Type runs into other type, lies under a later shape, runs past its card or into the frame, crosses a panel line or is cut short with an ellipsis. A name covers another place's mark. A place or title has no room for its name. | Type is set under 6.8 units. |
| Cards and lines | Cards overlap. A line drawn over a card that it does not connect runs through it for 12 units or more. | A line runs under such a card. A family tree's lines cross more than 4 times, and more than 12 times for every 100 lines. |
| Space | More than half of the 35 cells in a 7 by 5 grid hold only ground: sea, paper, tint, grid lines or the frame. | Four or more cells are bare. Ten or more names share a map cell, over three times the usual number. |
| Content | A card or event has no `locator` and no `refs`. | A card, event, journey or selectable item has no note. A journey has one stop. No journey visits a place. A source is never cited. Most places are estimates but `allEstimated` is unset. |
| Words | A note talks about the data, for example "verified" or "high confidence". Templated or boilerplate visit notes reach 40% or more of visits (with 10+ visits). | A note runs over 45 words, or 150 for the sheet's note and a book's `limits`. A caption runs over 7 words. A heading capitalises common words. Straight quotes or jargon appear. Templated or boilerplate visit notes reach 25% or more of visits (with 10+ visits). |
| Land geometry | On a non-survey `land` map, the largest floating coast polygon (area > 30,000, < 5% border vertices and perimeter) is a near-oval blob (`Q ≥ 0.70`, solidity `≥ 0.93`) inflated to 100+ vertices, or 90%+ of forest/desert patches (≥ 2 polygons) are near-rectangles (`rectFill ≥ 0.80`, solidity `≥ 0.88`). | On a non-survey `land` map, the largest floating coast polygon is a near-oval blob (`Q ≥ 0.70`, solidity `≥ 0.93`) with fewer than 100 vertices, or over 75% of forest/desert patches (≥ 2 polygons) are near-rectangles. |
| Size | The library plate reaches its budget, in KiB: land 48 (128 when the land map includes `geography.structures` or `geography.lines`, 224 for such a survey at standard 3 or higher, 320 for a standard 4 engraving), genealogy and timeline 96, diagram and stars 224, elevation and painted timeline 320. | |

The review cannot tell whether a sheet is true to its book or good to look at. Neither can it see type that is hard to read against busy ground. Look at the picture first.

### The full review at standard 3

Every sheet is held to this list as well, unless it is one of the older sheets in `tools/review/baseline.json`. The same review applies at [standard 4](#standard-4). For an older sheet the review prints how many of these faults it is allowed to keep. `--strict --all` lists them.

| Check | MUST FIX when | LOOK AT when |
| --- | --- | --- |
| Type | Anything visible at rest is set under 11 units. | |
| Lines | A line lies on another, runs through words or crosses a sign that belongs to another line. A sign is cut by a card or lies on a second sign. | Over 40% of all line runs in bundles. A line goes a long way round to join two near cards. |
| Key | A kind, colour or line that is drawn is not in the key. One sign stands for two things. `keyLabels` puts another word in place of the word of the table. It may add to it: “riding, a possession”. | The key has more than 12 entries. |
| Names | A name stands in the wrong era or row, or over 40 units from its mark with no leader. A leader runs through words. A tick has no label. | A name stands over 22 units from its mark. Many marks have no name. |
| Frame | The title box or any words touch the frame or the corner ornament. | |
| Land | A river reaches no water. A land journey goes over 14 units of water. A journey leaves the road that joins its two places. A name covers a ship. A town stands in open sea. A place that the sources call an orbit, a dream or another world stands on this ground with no inset. | A road runs through a name. A river crosses a range. A boundary ends nowhere. A ship crosses land. A name or the title box hides a coast, an island or a river mouth. |
| Layering & story | On a base map (`land`, `city`, or `stars`, excluding a dedicated `march` sheet), the resting plate bakes a character journey path onto `geography.structures`/`geography.lines`, stamps `warning` or chapter/numbered story captions onto `places.titles`, or binds base-map geometry to route `owners` (`K.belongs`) instead of letting the reader overlay world phenomena (`geography.overlays[]`) and character paths dynamically. Clean Tier 2 architectural cutaways (`elevation`) legitimately carry 0 baked story captions at rest; any caption an elevation does include must sit within 120 units of its stop or use a leader line. | A cutaway caption is over 120 units from a stop whose note it seems to tell. |
| Family & relations | On an explicit bloodline pedigree (`form: "genealogy"`), fewer than 60% of links pass on life or self (descent, marriage, adoption, succession, copies, rebirth). Tier 3 `tier: "relations"` sheets covering oaths, faction ties, and character progressions are not subject to the blood-only 60% floor. More than half of the links are hidden until someone zooms in. The tree falls into more than 3 pieces. | The largest piece holds fewer than 60% of the people. One card holds several people. |
| Speculative content | Any standard-3 (or `canon_only`) sheet sets `tier: "speculative"`, declares `geography.hypotheses`, or marks events, links, nodes, or edges as `speculative` or `hypothesis`. Speculative visuals are disallowed; textual doubts remain archival in `sources/<group>/structures.json`. | |
| Dates | More than 2 dates, and more than one in 12, run against the order of the axis. A date or a name is not the one in the sources. | One or two dates run against it. |
| Notes | Three things have one note, or three pairs of things do. | Two things have one note. |
| Composition | Two bands that show one measure have different scales. | Over half the places where a row meets an era are empty. Boxes are half empty. One shape is stamped many times. Clean uniform museum card grids and shared library frames are part of the unified visual system and are never penalized. |
| Words | A caption or note speaks of the data, the program or the reader’s buttons. | |
| Boards and cutaways | The sheet has a fault that `boardSheet` or `cutawaySheet` would have refused, such as water drawn as a rectangle. | A heading gives a number and does not say what it counts. |

A title on a curve is measured letter by letter, and a wrapped title line by line. Uniform archival museum cards are valid by default and require no `geography.uniform` excuse.

### Standard 4

Set `"standard": 4` in `map.json`. Plan the [museum plate](briefs/README.md) in the source view and run `node tools/check-fitness.js --group <group> --plan`. The [kit](kit.md#measured-ground-and-sections) supplies the drawing. The two painters read the following fields.

- A land map or elevation has an ordered `geography.engraving` of paths and text. Keep geographic outlines and places as well, for passages, picking and comparison. Every path has `d` and a named fill or a stroke with width `sw`. Use a `role` to distinguish the lines and a `material` for cut faces. Text carries `text`, `x`, `y` and `size`. The [validator](../engine/engraving.js) lists the pens and materials. A row appears at `minZoom` and disappears at `maxZoom`. Make a new impression at each threshold. Cropping an earlier impression loses detail.
- For a measured land surface, `geography.measuredRelief` names its `base` in the group’s `base/` directory. Give the plate coordinates of the model’s `origin` and the positive `scale` in plate units per model unit. East and south increase to the right and down. Both painters put continuous shading above the land fill in the relief edition. Parchment and ink take the hachures instead. A blue inscription set on the bank, such as the name of a spring, takes `onLand: true` so that the hillside is cleared around those letters at their own depth.
- `geography.sets` names combinations of the sheet’s own overlays by `id`, `label` and `layer_ids`. Keep the layers off at rest. Use `#treasure-island?set=landfall` in the reader. A timeline layer can follow `track_ids` or mark individual `event_ids` with a table of `labels` by event. A relations layer follows `edge_ids`. This keeps the emphasis on the actual marks when the layout changes.
- On a map, a journey’s `layer_ids` names the layers that explain its route. They open with the journey. Its first view includes their markers and sights, even where the traveller never went. An explicit layer selection in a link takes precedence.
- A timeline era carries its `clock`. Give every tick its source references and every change of scale a legend. An order ruler measures sequence alone. Where clocks change, `keyLabels` names the measure for each run by its clock. A noon tick named `tick-day1`, `tick-day2` and so on fixes the day on an hourly scale. An event’s `timeBasis` distinguishes a time that is `told`, `estimated` or `interpolated`.
- A relations plate gives rank to names set on open paper. Set `bounded: true` on a band to print the sides of the bracket down to `bottom`. A separate heading for the same party shares its panel by setting `faction` to the first band’s `id`. Look at the least important names and the lines between groups in ink.
- Run `node tools/print.js <sheet>` for the paper and set in the plan. Choose `--base` for a clear impression, `--set <id>` for a named set, or `--format A3|A2|A1|24x36` for different paper. Chromium sets the type and Poppler samples the PDF. Check the key, the length of the bar and the smallest lettering at actual size. The defaults write both files under `.scratch/print/`.

### Older sheets may only get better

`tools/review/baseline.json` holds, for each older sheet, how many faults of the full list it has. A sheet with more than that fails with “Worse than before”. The counts may only fall:

```sh
node tools/review.js --library           # every sheet against its count, and how common each fault is
node tools/review.js --library --lower   # write down the counts that have fallen
```

The first command also prints how many faults each older sheet has. Run the second after an improvement. It never raises a count and never adds a sheet. A sheet rebuilt to standard 3 leaves the file. Some rules are younger than the counts (`LATER` in `tools/review/baseline.js`). `--strict` names those faults on an older sheet, and they do not fail it.

## Boards

A board is a diagram drawn for one book. Its `spec` is a list of marks on the 1,400 × 960 grid, drawn in order, so list what lies underneath first. The sheet gets the paper, frame and type of the maps, and one title plate. Put the middle of the plate at `cartouche`. The plate shows the `name`, the `title` when it differs, the `author` and the `subtitle`. The [Decameron](../examples/board/decameron.json) and [Frankenstein](../examples/board/frankenstein.json) are complete examples. This one is small.

```json
{
  "version": 1,
  "id": "two-letters",
  "name": "Two Letters",
  "author": "A. Writer",
  "geography": {
    "chart": "diagram",
    "archetype": "board",
    "subtitle": "Who wrote to whom",
    "cartouche": [700, 130],
    "sources": ["https://example.org/the-book"],
    "spec": [
      { "mark": "band", "box": [80, 260, 1240, 560], "tint": "blue", "label": "The harbour town" },
      { "mark": "card", "id": "keeper", "box": [200, 420, 240, 80], "title": "The keeper", "text": "writes every Sunday", "shape": "page", "note": "He writes from the lighthouse.", "locator": "chapter 1" },
      { "mark": "card", "id": "daughter", "box": [960, 420, 240, 80], "title": "His daughter", "text": "answers once", "note": "She keeps every letter.", "locator": "chapter 9" },
      { "mark": "link", "id": "letters", "from": "keeper", "to": "daughter", "arrow": "end", "label": "forty letters", "side": "above", "note": "The mail boat carries them across the bay.", "locator": "chapters 1 to 8" },
      { "mark": "dot", "at": [700, 640], "shape": "diamond", "tint": "red", "label": "the wreck", "side": "below" },
      { "mark": "key", "at": [120, 860], "items": [{ "text": "a letter", "line": "solid", "arrow": true }] }
    ]
  }
}
```

| Mark | Fields | Draws |
| --- | --- | --- |
| `band` | `box` or `cell`, `label`, `side` (`top`, `bottom`, `left`, `right`), `anchor`, `tint`, `line`, `weight`, `size` | A tinted area for a column, row, day or room. With `line` it is ruled and covers what lies under it. Without, it is a wash, so rows can cross columns. |
| `rule` | `points`, `line`, `tint`, `weight` | A thin line through two or more points |
| `axis` | `from`, `to`, `range`, `ticks` as `[value, words]`, `label`, `side`, `tint`, `weight`, `size` | A level or upright scale |
| `card` | `box` or `cell`, `title`, `text`, `shape` (`box`, `round`, `page`, `plain`), `align` (`middle`, `left`), `tint`, `line`, `weight`, `size` | A box with a title and smaller italic text, wrapped to fit. `plain` draws the words alone. |
| `dot` | `at` or `cell`, `r`, `shape` (`circle`, `ring`, `square`, `diamond`, `cross`), `tint`, `label`, `side`, `width`, `size` | A point with an optional label beside it. `side` is `right` (default), `left`, `above`, `below` or `on`. |
| `link` | `from`, `to`, `onFocus`, `via`, `bend` (`straight`, `elbow`, `arc`), `line`, `arrow` (`none`, `end`, `start`, `both`), `tint`, `weight`, `label`, `labelAt`, `side`, `width`, `size` | A line between two marks or points. It stops at the edge of a card, dot, shape or band. The label sits on the line, broken around the words, unless `side` moves it off. |
| `text` | `at` or `cell`, `text`, `style` (`title`, `heading`, `label`, `caption`), `anchor`, `angle`, `width`, `tint`, `size` | Words set from a baseline at `at`. `width` wraps them. `tint` also accepts `paper`. |
| `shape` | `points`, `path` or `object`; `at`, `scale`, `flip`, `fill`, `tint`, `line`, `weight` | A drawn thing. A `path` uses capital `M`, `L`, `H`, `V`, `Q`, `C` and `Z` only. With `at`, its numbers are around that point. An `object` is one of the drawings of the elevation charts, such as `ship`, `villa` or `grove`, standing at `at`. `line` also accepts `none` and `tint` accepts `paper`. |
| `key` | `at`, `items`, `columns`, `width`, `title`, `size` | A small legend. Each item has `text` and a swatch: `tint` alone for a box, `line` (and `arrow`) for a line, or `shape` for a dot. An item with a `tint` may also give `means`, a word of your own. Marks that give the same `means` take its colour, and the board is refused when a mark in that colour does not say so. |
| `grid` | `box`, `columns`, `rows`, `gap` | Draws nothing. Later marks can give `cell` as `[column, row]` or `[column, row, columns, rows]`, counted from 1, instead of a box or point. A new grid replaces the last. |

Every visual mark (`band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) also accepts optional dynamic fields for interactive canonical layers:

- `lens`: string or array of strings naming the canonical thematic lens(es) this mark belongs to.
- `when`: conditional visibility/style override object `{ "lens?", "mode?", "focus?", "show"?: "only"|"hide", "tint?", "line?", "weight?", "alpha?" }`.

> [!NOTE]
> `hypothesis` / top-level `geography.hypotheses` remain engine-recognized only for non-refactored legacy sheets; standard-3 sheets disallow speculative hypothesis toggles (`tools/review/strict.js`).

Pair these with top-level `geography.legend` and `geography.dynamic` (`modes`, `defaultMode`, `lenses`, `presets`, `scrubber`, `eras`, etc.) to toggle canonical views cleanly across SVG and Canvas2D. Declarative board helpers live in [tools/kit/board.js](kit.md#boardjs).

Colours are names, never hex: `tint` is one of `red`, `orange`, `gold`, `green`, `teal`, `blue`, `violet`, `rose` and `ink` (the default), and `fill` also takes `paper`. Each theme has its own shade of each, and Ink rules a pattern in place of a colour. `line` is `solid`, `dashed`, `dotted` or `double`. A `\n` in any words starts a new line. The type face has Latin letters, accents and common punctuation only.

A `band`, `card`, `dot`, `link` or `shape` with an `id`, `note` and `locator` can be opened, searched and linked to as `#sheet?item=id`. Give it a `name` when it has no title or label. When the sheet has more than one source, give it `refs`, zero-based indices into `geography.sources`. Focusing it dims the marks that are not linked to it.

For a board that compares volumes, a band, card, dot, link, rule, text or shape can list its `books` by exact volume title. Choosing a volume dims marks that belong only to other volumes. Leave `books` out of marks that apply throughout. Opening a mark highlights its neighbours across volumes.

For a link that only appears when a reader selects one endpoint, set `onFocus` to the id of that endpoint. The endpoint must have a note. A direct link to the line itself also reveals it. Layout checks include these lines even while hidden.

The compiler lays the board out with the same measurements as the drawing and refuses it, naming each mark by its words and its place in the list, when:

- a field is unknown, a colour is not a palette name, or type is smaller than 11,
- words do not fit their card, or run off the sheet (keep within 22 to 1,378 across and 22 to 938 down),
- two labels, or two cards, overlap by more than 2 units, unless one card lies wholly inside the other or inside a band,
- words cross the edge of a card, touch a dot or drawing, or lie under a card or shape listed after them,
- a link runs through a card or dot that it does not join, or lies on another link,
- a line runs through words,
- anything lies under the title plate,
- an `id` is repeated, a link names no mark, `refs` name no source, or a mark with a `note` has no `locator`.

Run `node tools/build.js --spec examples/board/decameron.json --out .scratch/decameron.html` to see one.

## Engine settings

The compiler loads [engine/atlas.json](../engine/atlas.json) and the [stock styles](../engine/styles/). An optional `--engine DIR` supplies its own `atlas.json`, additional `styles/*.json`, or both. Settings override defaults by field. Journey settings, elevation settings, and each layout inherit unspecified fields. Arrays and a layout's optional `local` block replace the entire inherited value.

| Engine field | Purpose |
| --- | --- |
| `title`, `subtitle`, `defaultCategory` | Library text and category fallback |
| `sizes` | Distinct positive pixel counts up to 16,384. The first sets the SVG and packaged world size. All appear as PNG options. |
| `styleOrder` | Optional ordered allowlist of style IDs. The first applicable style is initially selected. Every chart in the collection needs at least one applicable style. Omitting the field includes all styles in file order. |
| `defaultLayout`, `layouts` | Set framing independently of any world name. `padding`, `minWidth` and `minHeight` are in grid units. `interactiveLabelBase`, `printLabelBase`, `minFactor` and `minLabelScale` are numbers from 0 to 1. An optional `local` block supplies `below`, `padding`, `minWidth` and `minHeight` for trips whose larger span falls below this threshold. |
| `journeys` | Set `width`, `selectedWidth`, `offset`, `badgeRadius` and a list of at least two `[dash,gap]` pairs for comparing routes. |
| `elevation` | Elevation chart defaults, including `{ "allLevels": false }` (a top-level `allLevels` override is also accepted in custom `atlas.json`). |

For a vector-only build, pass `--vector-only` (or `--no-relief`) to `tools/build.js`, or put `{"styleOrder":["parchment","ink"]}` in an override directory's `atlas.json`. The compiler skips generating relief rasters whenever no selected style uses them or `reliefTier` is `"none"`. To add a style, see [the style guide](styles.md) and the [Indigo example](../examples/custom-engine/styles/40-indigo.json).

## Programmatic use

From Node.js at the repository root:

- `require("./tools/data").compile({ spec, engine, ids, allLevels })` reads and validates the JSON documents without producing images.
- `require("./tools/data").library({ spec, engine, ids, allLevels, collection, vectorOnly, reliefTier })` adds shared fonts, paper grain, and optional relief rasters (`reliefTier: "web" | "print" | "none"`).
- `require("./tools/build").renderHTML(library(options), { minify })` returns a standalone offline HTML document; `buildSite(model, dir, options)` emits the lazy-loaded PWA static site (with SVG thumbnails via `renderThumbSVG`, compact v3 search index, external fonts, and dual-tier WebP reliefs).
- `require("./tools/export").plan(model, { worldOnly })` lists output dimensions, file formats, ink flags, and sheet counts before rendering.

All paths and selector arguments belong to the build, leaving the bundled reader independent of the source tree.
