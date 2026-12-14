# Mythograph

**[Explore Mythograph](https://spincyc.github.io/mythograph/)** · [Download the offline reader](https://github.com/spincyc/mythograph/raw/refs/heads/main/mythograph.html) · [Try the example atlas](https://spincyc.github.io/mythograph/examples/)

Mythograph is an interactive atlas of imagined worlds. Trace a character's journey book by book, compare two travelers or export a high-resolution map. The same engine turns your own JSON maps into standalone atlases.

For offline use, open [mythograph.html](mythograph.html) in a browser. That file contains the reader, artwork, fonts, journey data and source index. Following a reference opens an external site.

To create a map, try the [small example atlas](examples/atlas.html) and follow the [map specification guide](docs/maps.md). [Style definitions](docs/styles.md) apply across maps.

**Spoilers** appear when you search or select a volume. The first view of each world shows its geography with no journeys selected. The slider reveals the route in stages, but the accompanying text covers the whole book.

[![Mythograph library of twenty-four literary, fantasy, historical, and science-fiction worlds](docs/library.jpg)](https://spincyc.github.io/mythograph/)

## Finding your way

- **Browse & filter the catalogue**: Scan all twenty-four worlds in the master-detail **Index** or switch to **Plates** view. Filter live by title, author, series, category, or chart mode (**Land**, **Urban Survey**, **Orbital & Star**, **Elevation**), sort by curated order, title, author, volumes, or journeys, and preview styles right inside the live HiDPI spotlight plate.
- **Search** the library or open world (`Ctrl+K` or `/`) for a traveler, group, book, region or place. Try *Rand al'Thor*, *Logen Ninefingers*, *Paul Atreides*, *Hari Seldon*, *Patera Silk*, *Sir Able*, *Corban*, or *Leopold Bloom*. A visit opens the first occurrence of that place in the chosen itinerary.
- **Explore** edge-to-edge at native HiDPI resolution (up to 3× DPR / 4K–5K displays with progressive vector sharpening and ~60 FPS GPU-composited panning). Double-click to zoom, pan with arrow keys, zoom with `+` or `−`, toggle the explorer drawer with `B`, and fit the selection with `Home`. Use the unified top toolbar for **Map Style** (Swiss-atlas **Relief**, **Parchment**, copperplate **Ink**, **Starlight**, **Blueprint**), the searchable **Regions** popover, chart-aware **Display** presets (`Full`, `Routes`, `Atlas`, `Minimal`), and the **Key** popover.
- **Navigate multi-sheet, multi-cycle & multi-book worlds** from the unified left explorer drawer: switch companion **Atlas sheets** (planetary, tactical, urban, orbital, and elevation plates), **Series** cycles, and **Volumes** in one place. Click a volume title to browse solo, or check multiple volumes (or click **All**) to combine a traveler's itinerary chronologically across books.
- **Follow** a traveler or group across single or multiple volumes. Hover any settlement, route leg or stop badge for instant context, and click a stop to see every visit. Play/pause (`Space`) or step (`[` / `]`) through the route, or toggle **Full route**. Parallel lanes separate along shared corridors and return trips with directional arrows, ringed origins and destination pins.
- **Overlay & Expand Groups**: Overlay up to **8 journeys** simultaneously from the searchable roster (`+`), toggle **Sync all** to scrub them together, or click **Expand** on any group to display its shared trunk alongside converging and diverging member branches. The **Follow** list links matching names across every volume, series, and companion map on the shelf.
- **Export map** saves the whole world, a region, a framed journey or your current view. Choose SVG for scalable linework or PNG at 4,096 or 8,400 pixels on the long edge. During a journey, choose the part already covered or the full itinerary.

![Comparing Corban and Veradis in Malice](docs/journeys.jpg)

## Collection

The atlas covers 212 book volumes across twenty-four collections (thirty-seven map sets), with 451 regional views. An entry counts an individual or group in one volume. A person can appear across several volumes or companion sheets. Of 5,964 entries, 4,492 have multiple stops and 1,472 have one documented location. The 21,230 visits include returns.

| Map set | Chart | Volumes | Regions | Entries | Groups included | Single locations | SVG sheets |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [The Lord of the Rings](maps/middle-earth/) | Land | 3 | 46 | 282 | 56 | 83 | 987 |
| [The Wheel of Time](maps/wheel-of-time/) | Land | 15 | 18 | 352 | 49 | 63 | 1,113 |
| [A Song of Ice and Fire](maps/asoiaf/) | Land | 5 | 21 | 214 | 35 | 38 | 708 |
| [The First Law · Circle of the World](maps/first-law/) | Land | 10 | 11 | 219 | 23 | 33 | 693 |
| [The First Law · Styria, Osrung & Far Country](maps/first-law-theaters/) | Land (3-Panel) | 5 | 3 | 69 | 9 | 3 | 219 |
| [The Realm of the Elderlings](maps/elderlings/) | Land | 16 | 20 | 330 | 55 | 48 | 1,053 |
| [The Faithful and the Fallen](maps/banished/) | Land | 4 | 24 | 450 | 92 | 107 | 1,425 |
| [Malazan world](maps/malazan/) | Land | 23 | 22 | 1,390 | 221 | 559 | 4,239 |
| [Malazan · Kurald Galain](maps/kharkanas/) | Land | 2 | 10 | 116 | 17 | 38 | 381 |
| [Malazan · Bauchelain and Korbal Broach](maps/necromancers/) | Land | 7 | 6 | 128 | 16 | 37 | 405 |
| [The Second Apocalypse](maps/second-apocalypse/) | Land | 7 | 18 | 193 | 32 | 11 | 636 |
| [The Chronicles of Thomas Covenant](maps/covenant/) | Land | 10 | 19 | 217 | 29 | 6 | 711 |
| [Empire of Salt · Continental](maps/empire-of-salt/) | Land | 3 | 6 | 29 | 5 | 6 | 108 |
| [Empire of Salt · City of Darien](maps/empire-of-salt-darien/) | Urban Survey | 3 | 6 | 36 | 8 | 0 | 129 |
| [The Wizard Knight · The Seven Worlds](maps/wizard-knight-worlds/) | Elevation (Cosmology) | 2 | 5 | 37 | 6 | 8 | 129 |
| [The Wizard Knight · Mythgarthr](maps/wizard-knight-mythgarthr/) | Land | 2 | 5 | 37 | 6 | 3 | 129 |
| [The Books of Babel](maps/babel/) | Elevation | 4 | 12 | 104 | 23 | 4 | 351 |
| [Piranesi](maps/piranesi/) | Elevation | 1 | 11 | 18 | 3 | 2 | 90 |
| [Little, Big](maps/little-big/) | Land (Infundibular) | 6 | 12 | 82 | 14 | 3 | 285 |
| [Between Two Fires](maps/between-two-fires/) | Land (1348 France) | 1 | 12 | 28 | 3 | 4 | 123 |
| [Coldfire and prequels](maps/coldfire/) | Land | 5 | 23 | 134 | 41 | 70 | 474 |
| [The Sun Eater · The Settled Galaxy](maps/sun-eater/) | Star Chart | 7 | 24 | 233 | 53 | 112 | 774 |
| [The Sun Eater · Emesh](maps/sun-eater-emesh/) | Land (Planetary) | 1 | 4 | 34 | 9 | 3 | 117 |
| [The Sun Eater · Worlds of the Imperium](maps/sun-eater-worlds/) | Land (6-Planet Atlas) | 7 | 6 | 106 | 21 | 15 | 339 |
| [The Solar Cycle · Urth](maps/urth/) | Land | 5 | 10 | 162 | 33 | 91 | 519 |
| [The Solar Cycle · The Whorl](maps/solar-whorl/) | Elevation (Cutaway) | 5 | 8 | 84 | 15 | 13 | 279 |
| [The Solar Cycle · Blue & Green](maps/solar-blue-green/) | Land (Twin Worlds) | 3 | 7 | 52 | 11 | 15 | 180 |
| [Dune · Arrakis (Dune)](maps/dune-arrakis/) | Land (Polar) | 5 | 7 | 70 | 14 | 15 | 234 |
| [Dune · The Known Universe](maps/dune-imperium/) | Star Chart | 6 | 6 | 84 | 14 | 23 | 273 |
| [Foundation · The Galactic Empire](maps/foundation/) | Star Chart | 7 | 5 | 67 | 13 | 13 | 219 |
| [Foundation · Trantor](maps/foundation-trantor/) | Urban Survey | 6 | 6 | 37 | 7 | 1 | 132 |
| [Red Rising · The Solar System](maps/red-rising/) | Orbital | 6 | 11 | 210 | 29 | 11 | 666 |
| [Red Rising · Mars & The Institute](maps/red-rising-mars/) | Land (Planetary) | 6 | 7 | 135 | 25 | 18 | 429 |
| [Red Rising · Mercury (Helios)](maps/red-rising-mercury/) | Land (Planetary) | 3 | 6 | 46 | 10 | 1 | 159 |
| [Ulysses](maps/ulysses/) | Urban Survey (1904) | 6 | 9 | 59 | 11 | 10 | 207 |
| [The Cemetery of Forgotten Books](maps/zafon/) | Urban Survey (1917–60s) | 4 | 14 | 92 | 8 | 0 | 321 |
| [Pirate Freedom](maps/pirate-freedom/) | Land (Caribbean) | 1 | 11 | 28 | 9 | 5 | 120 |
| **Total** | | **212** | **451** | **5,964** | **1,025** | **1,472** | **19,356** |

The left explorer drawer switches **Atlas sheets**, **Series**, and single or multi-selected **Volumes** seamlessly in one place. **The Solar Cycle** unifies Gene Wolfe's entire twelve-book saga across *Urth* (*New Sun* + *Urth*), an architectural cutaway of *The Whorl* (*Long Sun* + *Return to the Whorl*), and a dual-panel plate of *Blue & Green* (*Short Sun*); **The Wizard Knight** pairs a seven-tier vertical cosmology (*Elysion* through *Niflheim*) with a continental chart of *Mythgarthr*; **Dune** pairs a north-polar palimpsest of *Arrakis (Dune)* (Books 1–5) with *The Known Universe* star chart (Books 1–6); **Foundation** pairs a galactic spiral chart with a domed urban survey of *Trantor*; **The First Law** pairs *The Circle of the World* (all 10 books) with a 3-panel tactical folio of *Styria, Osrung & The Far Country*; **Empire of Salt** pairs its inland continental theater with an urban survey of *City of Darien*; and **The Wheel of Time** spans all 15 volumes from *New Spring* through *A Memory of Light*. Multi-sheet and multi-cycle coverage also spans **Malazan** (3 sheets, 6 series), **Red Rising** (3 sheets), **The Sun Eater** (3 sheets), **The Realm of the Elderlings** (16 novels), **The Chronicles of Thomas Covenant** (10 novels), **The Second Apocalypse** (7 novels), **Coldfire** (5 novels), and books-only **A Song of Ice and Fire** (5 novels). This is the publication coverage used on 14 December 2026.

### Beyond continental fantasy

Mythograph extends the same interactive explorer, multi-book merger, playback, comparison and export engine across four distinct cartographic projections:

- **Architectural & Cosmological Elevations (`elevation` — Folio, Blueprint, Ink):** **The Wizard Knight** renders Gene Wolfe's seven stacked worlds (*Elysion* through *Niflheim*) with *America* and *Dream* wings, the *Tower of Glas* piercing the horizon, and *Burning Mountain* dropping into *Muspel*; **The Solar Cycle · The Whorl** pairs a longitudinal cutaway of the rotating generation ship and its axial *Long Sun* with an enlarged hillside cutaway of *Viron* and a transverse end-cap key; **The Books of Babel** renders a 64-Ringdom cutaway of the Tower of Babel; **Piranesi** renders an 18th-century Piranesian cross-section of the three-tiered House alongside a planimetric compass and Modern Britain threshold panel.
- **Historical & Speculative Urban Surveys (`land` with `survey: true`, `layout: "urban"`):** **Ulysses** plots Bloomsday atop a conformal 1:1 1904 Ordnance Survey of Dublin (341 multi-tier streets, 58 blocks); **The Cemetery of Forgotten Books** plots Zafón's Barcelona (371 streets, 80 blocks) plus Paris, Puigcerdà, and Madrid; **Empire of Salt · City of Darien** charts the concentric walled river-city and its Riverfront Chain; **Foundation · Trantor** maps the domed Imperial ecumenopolis and its sub-level grav-tubes.
- **Inverted-Scale, Polar & Historical Land Cartography:** **Dune · Arrakis (Dune)** honors Dorothy de Fontaine's 1965 north-polar projection across five millennia of desert, Sareer, and Rakis epochs; **Little, Big** visualizes John Drinkwater's *Infundibulum*; **Between Two Fires** maps 1348 Black Death France; **Pirate Freedom** maps the 17th-century Caribbean and Spanish Main.
- **Orbital, Galactic & Companion Planetary Charts (`stars` + `land`):** **Foundation** and **Dune** map grand-design galactic realms paired with surface sheets; **Red Rising** pairs a heliocentric *Solar System* orbital chart with planetary land plates for *Mars & The Institute* and *Mercury (Helios)*; **The Sun Eater** pairs a 173-world *Settled Galaxy* star chart with *Emesh* and *Worlds of the Imperium*.

## Evidence and uncertainty

This is an unofficial reader's atlas. The artwork is drawn from geometric data. Its coasts, illustrative mountains and forests, synthetic shading and distances are interpretations. The [Tor preview of Valour](https://cdn.waterstones.com/special/pdf/9780230758469.pdf#page=8), [Tolkien's regional maps](https://tolkiengateway.net/wiki/The_West_of_Middle-earth_at_the_End_of_the_Third_Age) and [Malazan Maps](https://www.malazanmaps.com/maps/) are among the geographical references. **Atlas notes** describes each reconstruction and links its references. **Sources & coverage** on each entry gives book-specific limits and the references used for that entry.

Solid letters identify anchors on the reconstructed map. Open, dashed letters and asterisks identify estimated placements. Some entire maps use estimates. A dashed line connects reported stops in reading order. It may compress a sea voyage, underground passage or magical transition. It does not establish an exact road, a speed, a simultaneous meeting, or a complete list of intermediate stops. Multiple nearby scenes sometimes share a single anchor. A one-pin record documents a location without drawing an unsupported route.

Public previews, chapter guides, rereads, fan indexes, reviews and reader reports vary in reliability. They leave gaps for minor figures and scenes. Group rosters can include people who join or leave partway through. The coverage is selective and has not been checked line by line against the novels. Links can change or reveal events beyond a selected book. Character names, stories and settings belong to their respective creators. The embedded Cormorant fonts carry the [SIL Open Font License](assets/OFL.txt).

## Map files

Every [map folder](maps/) contains three 8,400 × 5,760 images and a compressed archive of self-contained SVGs. Land and urban-survey sheets come in parchment, shaded relief and ink; orbital and star charts come in starlight, survey and ink; architectural elevations come in folio, blueprint and ink. Each archive includes the base sheets, all regional crops and one sheet per entry per style. The caption on a journey sheet gives the ordered stops.

For a single image, the reader's export button is the simplest option. Extracting an entire archive can take several gigabytes because each SVG carries its own background. To list sheets and extract only Corban's parchment map from *Malice* with GNU tar and Zstandard, run

```sh
tar --zstd -tf maps/banished/sheets.tar.zst
mkdir -p .scratch/example
tar --zstd -xf maps/banished/sheets.tar.zst -C .scratch/example \
  banished/parchment/01-malice/individuals/corban.svg
```

## Build your own atlas

Use Node.js 26 from the repository root. The JavaScript uses only Node built-ins. The stock collection, the two examples and any vector-only atlas build offline with Node alone.

```sh
# Start with one small editable JSON map.
node tools/build.js --spec examples/island.json --out .scratch/island.html

# Add a second map and an engine that supplies a fourth style.
node tools/build.js --spec examples/collection.json --engine examples/custom-engine --out .scratch/coast.html

# Rebuild just a selection, using the stock engine.
node tools/build.js urth sun-eater --out .scratch/science.html

# Validate and rebuild the offline reader and lazy-loaded web site.
node tools/check.js
node tools/build.js
node tools/build.js --site .scratch/site
```

Open the output HTML in a browser. The checked-in [example reader](examples/atlas.html) uses the second command with `--out examples/atlas.html`. Choose *The Lantern Voyage* and switch to **Indigo**. Its [style file](examples/custom-engine/styles/40-indigo.json) inherits parchment and overrides selected fields. Both maps also work with the stock engine.

| To change | Edit |
| --- | --- |
| An individual map or its book order | Its manifest, for example [Urth](data/urth/map.json), and the JSON it references |
| Which maps appear, and in what order | [Collection](data/collection.json) |
| Reader title, route appearance, export sizes and framing | [Engine settings](engine/atlas.json) or a separate [override directory](examples/custom-engine/) |
| Colors, symbols, layer visibility, typography and stroke weights | [Style definitions](engine/styles/) |
| How an element is drawn across all maps | [Rendering modules](atlas/render/), [Canvas renderer](atlas/canvas.js) or [journeys](atlas/journeys.js) |
| How users explore the compiled data | [Reader](atlas/reader.js), [HTML template](atlas/index.html) and [CSS](atlas/reader.css) |

See the [map specification](docs/maps.md) and [style guide](docs/styles.md) for the available fields, examples and extension points. Make changes in the sources and rebuild. Generated HTML and map downloads can be replaced by the tools.

### Terrain, packaging and verification

Use Python (NumPy + Pillow, no SciPy required) for fresh relief shading, world packaging and archive verification. Packaging uses Bash, system Chromium (via tiled CDP capture), GNU tar and Zstandard.

```sh
python3 -m venv .scratch/venv
. .scratch/venv/bin/activate
python -m pip install -r requirements.txt
# If you don't have Chromium on PATH
python -m playwright install chromium
export PYTHON=python
```

The compiler checks the geometry and renderer hashes before reusing the supplied background JPEGs. Changing ridges or rivers generates fresh relief automatically in `.scratch/relief-cache/`. Changing labels, journeys or coastlines can reuse the same relief. A plain chart without rivers or ridges uses the style's paper color for the relief base. The [engine settings](docs/maps.md#engine-settings) can also select only vector styles.

```sh
# Preview the output plan before rendering thousands of files.
node tools/export.js --plan
node tools/export.js .scratch/sheets --spec examples/collection.json --engine examples/custom-engine
# Build and verify a complete map package.
tools/package.sh urth
python tools/verify.py urth

# Test the compiler, deterministic builds and rendering.
node --test tests/*.test.js
python tests/example.py
python tools/smoke.py --atlas examples/atlas.html
python tools/smoke.py
python tools/verify.py
```

The HTML builder, checker, SVG exporter, packaging and verification accept `--spec FILE`, `--engine DIR` and optional map IDs. With no IDs the full input collection is selected. The HTML builder defaults to `mythograph.html`. Packaging and verification default to `maps/` and accept `--out DIR`. Use a separate output directory for a custom engine. Packaging stages one map's uncompressed sheets at a time under `.scratch/` and publishes the selected bundles together. Use a destination on the same filesystem and allow several gigabytes of temporary space for the larger sets.

`tools/check.js` validates referenced locations, sources, rosters, geometry, crops, names and export paths, and samples every style. Assessing the accuracy of each source requires editorial review. The browser tests cover offline exploration and downloads. Verification streams each archive and compares the SHA-256 of every SVG against a fresh render. It also checks the packaged world image formats, dimensions and integrity.

### Publishing to GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) tests the engine, checks both collections and builds two standalone pages from source. Pull requests run these checks. A successful push to `main` deploys the library at the project root and *The Coast Pilot* under `examples/`. The [Actions tab](https://github.com/spincyc/mythograph/actions/workflows/pages.yml) also lets you redeploy `main` manually.

For a fork, select **GitHub Actions** in **Settings → Pages → Build and deployment**. Only the two generated readers go into the site. Keep the offline copies in the repository current by running `node tools/build.js` and the [example build](#build-your-own-atlas) with `--out examples/atlas.html` when their inputs change.

### Reproducibility

Map and book order come from explicit arrays. Map sources contain no executable code, paths to background images or style-specific drawing instructions. The compiler expands references, checks the data and attaches independent layout and style settings. Browser downloads and command-line exports share the same SVG renderer. The build embeds no local paths, timestamps or random identifiers. Procedural marks use fixed seeds. Package metadata uses sorted names, fixed modes, timestamps and ownership.

Repeated builds with the same inputs and toolchain should produce identical files. Preserve array and drawing order when editing a specification. For reproducible raster pixels use the same Chromium, system fonts, Python dependencies and platform. The browser may substitute local fonts for unbundled typefaces. Archive compression can vary across Zstandard versions. The supplied JPEGs are caches derived from the specifications and can be regenerated with the terrain renderer.
