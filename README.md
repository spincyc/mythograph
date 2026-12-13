# Mythograph

**[Explore Mythograph](https://spincyc.github.io/mythograph/)** · [Download the offline reader](https://github.com/spincyc/mythograph/raw/refs/heads/main/mythograph.html) · [Try the example atlas](https://spincyc.github.io/mythograph/examples/)

Mythograph is an interactive atlas of imagined worlds. Trace a character's journey book by book, compare two travelers or export a high-resolution map. The same engine turns your own JSON maps into standalone atlases.

For offline use, open [mythograph.html](mythograph.html) in a browser. That file contains the reader, artwork, fonts, journey data and source index. Following a reference opens an external site.

To create a map, try the [small example atlas](examples/atlas.html) and follow the [map specification guide](docs/maps.md). [Style definitions](docs/styles.md) apply across maps.

**Spoilers** appear when you search or select a volume. The first view of each world shows its geography with no journeys selected. The slider reveals the route in stages, but the accompanying text covers the whole book.

[![Mythograph library of eighteen literary, fantasy, historical, and science-fiction worlds](docs/library.jpg)](https://spincyc.github.io/mythograph/)

## Finding your way

- **Browse & filter the catalogue**: Scan all eighteen worlds in the master-detail **Index** or switch to **Plates** view. Filter live by title, author, series, category, or chart mode (**Land**, **Urban Survey**, **Orbital & Star**, **Elevation**), sort by curated order, title, author, volumes, or journeys, and preview styles right inside the live spotlight plate.
- **Search** the library or open world (`Ctrl+K` or `/`) for a traveler, group, book, region or place. Try *Corban*, *Darujhistan*, *Leopold Bloom*, *Senlin*, *Darrow*, or *First Vestibule*. A visit opens the first occurrence of that place in the chosen itinerary.
- **Explore** edge-to-edge by dragging, scrolling or pinching at 60 FPS. Double-click to zoom. Focus the map to pan with the arrow keys, zoom with `+` or `−`, toggle the explorer drawer with `B`, toggle layers from the header, and fit the selection with `Home`. Switch styles without losing your position.
- **Follow** a traveler or group through a volume. Hover any settlement, route leg or stop badge for instant context, and click a stop to see every visit. Play/pause (`Space`) or step (`[` / `]`) through the route, or toggle **Full route**. Parallel lanes separate along shared corridors and return trips with directional arrows, ringed origins and destination pins.
- **Overlay & Expand Groups**: Overlay up to **8 journeys** simultaneously from the searchable roster (`+`), toggle **Sync all** to scrub them together, or click **Expand** on any group to display its shared trunk alongside converging and diverging member branches. The **Follow** list links matching names across every volume and series on the map.
- **Export map** saves the whole world, a region, a framed journey or your current view. Choose SVG for scalable linework or PNG at 4,096 or 8,400 pixels on the long edge. During a journey, choose the part already covered or the full itinerary.

![Comparing Corban and Veradis in Malice](docs/journeys.jpg)

## Collection

The atlas covers 123 volumes across eighteen collections (twenty map sets), with 335 regional views. An entry counts an individual or group in one volume. A person can appear in several volumes or have distinct entries for different periods. Of 4,575 entries, 3,314 have multiple stops and 1,261 have one documented location. The 16,374 visits include returns.

| Map set | Chart | Volumes | Regions | Entries | Groups included | Single locations | SVG sheets |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [The Lord of the Rings](maps/middle-earth/) | Land | 3 | 46 | 282 | 56 | 83 | 987 |
| [A Song of Ice and Fire](maps/asoiaf/) | Land | 5 | 21 | 219 | 40 | 40 | 723 |
| [The Realm of the Elderlings](maps/elderlings/) | Land | 16 | 20 | 356 | 81 | 66 | 1,131 |
| [The Faithful and the Fallen](maps/banished/) | Land | 4 | 24 | 450 | 92 | 107 | 1,425 |
| [Malazan world](maps/malazan/) | Land | 23 | 22 | 1,390 | 221 | 559 | 4,239 |
| [Malazan · Kurald Galain](maps/kharkanas/) | Land | 2 | 10 | 116 | 17 | 38 | 381 |
| [Malazan · Bauchelain and Korbal Broach](maps/necromancers/) | Land | 7 | 6 | 128 | 16 | 37 | 405 |
| [The Second Apocalypse](maps/second-apocalypse/) | Land | 7 | 18 | 204 | 42 | 12 | 669 |
| [The Chronicles of Thomas Covenant](maps/covenant/) | Land | 10 | 19 | 238 | 50 | 6 | 774 |
| [The Books of Babel](maps/babel/) | Elevation | 4 | 12 | 111 | 24 | 4 | 372 |
| [Piranesi](maps/piranesi/) | Elevation | 1 | 11 | 20 | 5 | 2 | 96 |
| [Little, Big](maps/little-big/) | Land (Infundibular) | 6 | 12 | 88 | 19 | 3 | 303 |
| [Between Two Fires](maps/between-two-fires/) | Land (1348 France) | 1 | 12 | 31 | 6 | 5 | 132 |
| [Coldfire and prequels](maps/coldfire/) | Land | 5 | 23 | 134 | 41 | 70 | 474 |
| [Red Rising](maps/red-rising/) | Orbital | 6 | 11 | 219 | 38 | 11 | 693 |
| [The Sun Eater](maps/sun-eater/) | Star Chart | 7 | 24 | 233 | 53 | 112 | 774 |
| [The Book of the New Sun and coda](maps/urth/) | Land | 5 | 10 | 162 | 33 | 91 | 519 |
| [Ulysses](maps/ulysses/) | Urban Survey (1904) | 6 | 9 | 54 | 7 | 9 | 192 |
| [The Cemetery of Forgotten Books](maps/zafon/) | Urban Survey (1917–60s) | 4 | 14 | 106 | 20 | 0 | 363 |
| [Pirate Freedom](maps/pirate-freedom/) | Land (Caribbean) | 1 | 11 | 34 | 9 | 6 | 138 |
| **Total** | | **123** | **335** | **4,575** | **870** | **1,261** | **14,790** |

The **Series** menu under Malazan switches among the ten *Book of the Fallen* novels, six *Novels of the Malazan Empire*, four *Path to Ascendancy* books, three *Tales of Witness*, two *Kharkanas* novels and seven novellas. Similarly, **The Realm of the Elderlings** switches across all five cycles (16 novels), **The Chronicles of Thomas Covenant** across all three Chronicles (10 novels), **The Second Apocalypse** across *The Prince of Nothing* and *The Aspect-Emperor* (7 novels), **Red Rising** across the original and sequel series (6 novels through *Light Bringer*), and **Coldfire** between the main trilogy and prequels. **A Song of Ice and Fire** strictly follows the five published novels (*A Game of Thrones* through *A Dance with Dragons*) with zero adaptation-only plotlines. This is the publication coverage used on 13 December 2026.

### Beyond continental fantasy

Mythograph extends the same interactive explorer, playback, comparison and export engine across four distinct cartographic projections:

- **Architectural Elevations (`elevation` — Folio, Blueprint, Ink):** **The Books of Babel** renders a vertical cutaway of the 64-Ringdom Tower of Babel with airships, lift shafts and elevation rulers; **Piranesi** renders an 18th-century Piranesian cross-section of the three-tiered House (cloud-filled Upper Halls, sculpted Middle Statue Halls receding along a logarithmic Western Gallery Vista to `∞`, and wave-hatched Imprisoned Ocean Lower Halls) alongside a 2D eight-axis planimetric compass and Modern Britain threshold panel.
- **Historical Urban Surveys (`land` with `survey: true`, `layout: "urban"`):** **Ulysses** plots Bloomsday atop a conformal 1:1 1904 Ordnance Survey of Dublin with progressive 3-tier zoom addresses, canals, Liffey bridges, railways and tramways; **The Cemetery of Forgotten Books** plots Zafón's four novels across a pre-1992 1917–1960s Barcelona survey paired with right-hand insets for Paris, Puigcerdà and Madrid.
- **Inverted-Scale & Historical Land Cartography:** **Little, Big** visualizes John Drinkwater's *Infundibulum* (*"the farther in you go, the bigger it gets"*) on a continuous plate where Manhattan is dwarfed by five-winged Edgewood House and the expanding Larger Interior of Faerie; **Between Two Fires** maps 1348 Black Death France; **Pirate Freedom** maps the 17th-century Caribbean and Spanish Main.
- **Orbital & Galactic Charts (`stars` — Starlight, Survey, Ink):** **Red Rising** renders a heliocentric Solar System with planetary orbits, rocky asteroid/Kuiper belts, moons and ringed giants across six novels; **The Sun Eater** charts 173 worlds across the Settled Galaxy; **The Book of the New Sun** reconstructs pre-flood Urth following [Lexicon Urthus](https://www.siriusfiction.com/lexicon.html).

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
