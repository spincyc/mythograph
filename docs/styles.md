# The three editions

Every plate is printed in three editions, as an engraving used to be sold plain, coloured or on dark paper. They live in [engine/styles/](../engine/styles/) and belong to the whole library: no book has a theme, a palette or a paper of its own.

| ID and file | Name on the sheet | What it is on [a museum plate](briefs/README.md) |
| --- | --- | --- |
| `parchment`, [10-parchment.json](../engine/styles/10-parchment.json) | **Parchment** (land), **Chronicle** (timeline), **Folio** (cutaway, board), **Pedigree** (tree) | The engraving: fine dark lines on clean ivory paper, a few muted washes, relief by engraved shading |
| `relief`, [20-relief.json](../engine/styles/20-relief.json) | **Relief** (land), **Blueprint** (timeline, cutaway), **Survey** (city), **Obsidian** (tree, board, stars) | The survey: continuous tone from the model of heights on land, light lines on a dark ground for measured drawings |
| `ink`, [30-ink.json](../engine/styles/30-ink.json) | **Ink** (all) | The proof: black on white, everything by width of line, dash and hatching. What cannot be told apart here is not told apart |

The paper is clean in all three: no stains, no torn or darkened edges, no grain that covers a line. The files still hold the washes, stamps and textures of the older sheets. They go sheet by sheet as [standard 4](handoff.md#the-museum-plate-what-the-tools-cannot-do-yet) arrives.

## Adding a custom style (external engines)

A style is one JSON file. The build reads [engine/styles/](../engine/styles/) in filename order. An external `--engine DIR`’s `styles/` directory can append options to this list. Maps supply the chart type and geometry. The same style applies to every map of that chart type.

To try a fourth style, save this as `.scratch/dusk/styles/40-dusk.json` from the repository root, creating the directories first.

```json
{
  "id": "dusk",
  "extends": "parchment",
  "land": {
    "label": "Dusk",
    "palette": {
      "pen": "#362042",
      "water": "#344666",
      "oceanCenter": "#dbd4e5",
      "oceanEdge": "#99b4c6"
    },
    "weights": { "coast": 2, "river": 1.5 },
    "font": { "face": "Georgia, serif", "weight": 600 },
    "layers": { "waves": false, "ships": false, "texture": false },
    "routes": ["#a11c42", "#184097"]
  },
  "stars": {
    "label": "Twilight",
    "palette": { "sky": "#180f2f", "cloud": "#be79b8" },
    "layers": { "grid": false }
  }
}
```

```sh
node tools/build.js --engine .scratch/dusk --vector-only --out .scratch/dusk.html
```

Open the resulting file offline. Look for **Dusk** on a land map and **Twilight** on the star chart. To ship a new default, put the style in `engine/styles/` and rebuild with `node tools/build.js --site .scratch/site` (or `--out`). Keep the same ID to carry a reader's selection between chart types.

## Inheritance and validation

- An `id` starts with a lowercase ASCII letter and may include lowercase letters, digits and hyphens. Each ID is unique across the loaded files.
- Supply `land`, `stars`, `elevation`, `genealogy`, `timeline`, `diagram`, or any combination. Omitting a chart skips that option entirely. Each declared chart inherits from the matching chart of `extends`. Parent files may occur later in sort order. Unresolved parents and cycles fail the build.
- Nested objects merge by field. Arrays replace the parent's entire array. Set a layer to `false` to hide it. A style without a parent supplies every field. [10-parchment.json](../engine/styles/10-parchment.json) shows the full vocabulary for all six charts.
- A `label` is the reader's button text and determines the export folder. Use ASCII letters and digits with single spaces or hyphens between words. Within a chart, labels must be distinct after conversion to lowercase hyphenated names.
- Colors accept `#RGB`, `#RRGGBB` or `black`. Unknown fields, malformed values and raw markup fail validation.

## Options

| Field | Purpose |
| --- | --- |
| `palette` | Shared colors are `pen`, `trim`, `paper`, `sea`, `water` and `green`. Land adds colors for ocean and land gradients, shores, woods, mountains (`peak`, `shadow`, `snow`), `fade` vignette, `bark` and `boundary`. The eight tree symbols cycle through the nonempty `foliage` array. Stars add `sky`, `cloud`, `dust` and `core`. Elevation adds `skyTop`, `skyBottom`, `ground`, `stone`, `stoneShade`, `cutaway`, `interior`, `accent`, `cloud`, `grid` and `fade`. Genealogy adds `card`, `cardBorder`, `band`, `bandAlt`, `accent`, `blood`, `union`, `special`, `loop`, `divine`, `grid` and `fade` (stock labels: **Pedigree**, **Obsidian**, **Ink**). Timeline adds `band`, `bandAlt`, `track`, `trackBorder`, `axis`, `accent`, `jump`, `loop`, `worldHop`, `retrograde`, `channel`, `scenePill`, `synchrony`, `veil`, `grid` and `fade` (stock labels: **Chronicle**, **Blueprint**, **Ink**). Diagram adds `panel`, `panelAlt`, `border`, `accent`, `accent2`, `accent3`, `accent4`, `muted`, `highlight`, `grid` and `fade` (stock labels: **Folio**, **Obsidian**, **Ink**). |
| `routes` | An ordered array of at least two colors for comparing journeys. |
| `font` | `face` is a comma-separated list of unquoted family names. Only Cartographer is bundled. Use a generic fallback for local fonts. `weight` runs from 100 to 900 in hundreds. `titleScale` sizes geographic titles and `placeScale` sizes settlement names. |
| `base` | Land fills can use the `tint` gradient, solid `paper` or `raster` relief. Flat terrain without a raster uses the paper color. |
| `weights` | Land stroke widths for `coast`, `river` and `boundary` in design units. Stroke widths and font scales must be positive and at most 20. |
| `modern`, `ink`, `dark` | Boolean switches for simplified land symbols and headings, monochrome line treatments and dark-background contrast respectively. Set palette colors separately. |
| `format` | `jpg` or `png` for packaged world images. |

## Layers

Each switch in `layers` controls visibility. Shared switches are `frame`, `titles`, `markers` and `names`. A map can show markers without names, or names without markers.

| Chart | Additional switches |
| --- | --- |
| Land | `rays`, `waves`, `shore`, `contours`, `wash`, `grass`, `forest`, `trees`, `peaks`, `lakes`, `rivers`, `boundaries`, `coast`, `texture`, `ships`, `compass`, `cartouche` |
| Stars | `grid`, `scatter`, `clouds`, `arms`, `core` |
| Elevation | `sky`, `strata`, `grid`, `structures`, `hatch`, `lines`, `clouds`, `vessels`, `axis`, `cartouche`, `texture` |
| Genealogy | `bands`, `grid`, `edges`, `unions`, `nodes`, `annotations`, `cartouche`, `texture` |
| Timeline | `eras`, `tracks`, `grid`, `spans`, `links`, `events`, `axis`, `annotations`, `cartouche`, `texture` |
| Diagram | `bands`, `grid`, `links`, `nodes`, `annotations`, `legend`, `cartouche`, `texture` |

`forest` paints the underlying wash independently of individual `trees`. The map provides positions for ships, compass and cartouche. A regional crop excludes the land frame, compass and cartouche. Layer order and seeded placement live in [atlas/render/](../atlas/render/), shared by the browser and the SVG exporter. Hiding a layer preserves the positions of the remaining marks.
