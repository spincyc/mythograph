# Mythograph

**[Explore Mythograph](https://spincyc.github.io/mythograph/)** · [Download offline bundles & print plates (Releases)](https://github.com/spincyc/mythograph/releases) · [Try the example atlas](https://spincyc.github.io/mythograph/examples/)

Mythograph is an interactive atlas of imagined worlds. Trace a character's journey book by book, compare up to eight travelers simultaneously or export a high-resolution map. The same engine turns your own JSON maps into standalone offline readers or lazy-loaded static web apps.

**Offline use:** The [GitHub Pages app](https://spincyc.github.io/mythograph/) is an installable Progressive Web App (PWA) with a deterministic service worker — install it and pin individual worlds or the entire atlas for full offline access without single-file base64 bloat. For air-gapped single-file HTML readers, download `mythograph-vector.html` (all 46 worlds, vector styles, ~4.3 MiB) or any per-collection full-relief bundle (`offline-<collection>.html`) from [GitHub Releases](https://github.com/spincyc/mythograph/releases). Following a bibliographic reference opens an external site.

To create a map, try the [example atlas](https://spincyc.github.io/mythograph/examples/) and follow the [map specification guide](docs/maps.md). [Style definitions](docs/styles.md) apply across maps.

**Spoilers** appear when you search or select a volume. The first view of each world shows its geography with no journeys selected. The slider reveals the route in stages, but the accompanying text covers the whole book.

[![Mythograph library of thirty literary, classical, fantasy, historical, and science-fiction worlds](docs/library.jpg)](https://spincyc.github.io/mythograph/)

## Finding your way

- **Browse & filter the catalogue**: Scan all thirty collections in the master-detail **Index** or switch to **Plates** view with instant crisp SVG thumbnails. Filter live by title, author, series, category, or chart mode (**Land**, **Urban Survey**, **Orbital & Star**, **Elevation**), sort by curated order, title, author, volumes, or journeys, and preview styles right inside the live HiDPI spotlight plate.
- **Search** the library or open world (`Ctrl+K` or `/`) for a traveler, group, book, region or place. Try *Rand al'Thor*, *Ged*, *James Holden*, *Dante Alighieri*, *Odysseus*, *Paul Atreides*, *Isaac Dan der Grimnebulin*, *Patera Silk*, or *Leopold Bloom*. A visit opens the first occurrence of that place in the chosen itinerary.
- **Explore** edge-to-edge at native HiDPI resolution (up to 3× DPR / 4K–5K displays with progressive vector sharpening, on-demand 5,600 × 3,840 HD relief upgrade when zoomed in, and ~60 FPS GPU-composited panning). Double-click to zoom, pan with arrow keys, zoom with `+` or `−`, toggle the explorer drawer with `B`, and fit the selection with `Home`. Use the unified top toolbar for **Map Style** (Swiss-atlas **Relief**, **Parchment**, copperplate **Ink**, **Starlight**, **Blueprint**), the searchable **Regions** popover, chart-aware **Display** presets (`Full`, `Routes`, `Atlas`, `Minimal`), live **All levels** toggle on multi-tier cutaways (such as all 64 Ringdoms of *The Tower of Babel* or all 33 Realms of *The Divine Comedy*), and the **Key** popover.
- **Navigate multi-sheet, multi-cycle & multi-book worlds** from the unified left explorer drawer: switch companion **Atlas sheets** (planetary, tactical, urban, orbital, and elevation plates), **Series** cycles, and **Volumes** in one place. Click a volume title to browse solo, or check multiple volumes (or click **All**) to combine a traveler's itinerary chronologically across books.
- **Follow** a traveler or group across single or multiple volumes. Hover any settlement, route leg or stop badge for instant context, and click a stop to see every visit. Play/pause (`Space`) or step (`[` / `]`) through the route, or toggle **Full route**. Parallel lanes separate along shared corridors and return trips with directional arrows, ringed origins and destination pins.
- **Overlay & Expand Groups**: Overlay up to **8 journeys** simultaneously from the searchable roster (`+`), toggle **Sync all** to scrub them together, or click **Expand** on any group to display its shared trunk alongside converging and diverging member branches. The **Follow** list links matching names across every volume, series, and companion map on the shelf.
- **Export map** saves the whole world, a region, a framed journey or your current view. Choose SVG for scalable linework or PNG at 4,096 or 8,400 pixels on the long edge. During a journey, choose the part already covered or the full itinerary.

![Comparing Corban and Veradis in Malice](docs/journeys.jpg)

## Collection

The atlas covers 255 book volumes across thirty collections (forty-six map sets), with 535 regional views. An entry counts an individual or group in one volume. A person can appear across several volumes or companion sheets. Of 6,779 entries, 5,172 have multiple stops and 1,607 have one documented location. The 24,948 visits include returns. Every route carries chronological `time` annotations.

| Map set | Chart | Volumes | Regions | Entries | Groups included | Single locations | SVG sheets |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [The Lord of the Rings](data/middle-earth/map.json) | Land | 3 | 46 | 282 | 56 | 83 | 987 |
| [The Wheel of Time](data/wheel-of-time/map.json) | Land | 15 | 18 | 352 | 49 | 63 | 1,113 |
| [A Song of Ice and Fire](data/asoiaf/map.json) | Land | 5 | 21 | 214 | 35 | 38 | 708 |
| [The First Law · Circle of the World](data/first-law/map.json) | Land | 10 | 11 | 219 | 23 | 33 | 693 |
| [The First Law · Styria, Osrung & Far Country](data/first-law-theaters/map.json) | Land (3-Panel) | 5 | 3 | 69 | 9 | 3 | 219 |
| [The Realm of the Elderlings](data/elderlings/map.json) | Land | 16 | 20 | 330 | 55 | 48 | 1,053 |
| [Earthsea · The Archipelago & The Reaches](data/earthsea/map.json) | Land (Archipelago) | 6 | 13 | 130 | 30 | 29 | 432 |
| [The Faithful and the Fallen](data/banished/map.json) | Land | 4 | 24 | 450 | 92 | 107 | 1,425 |
| [Malazan world](data/malazan/map.json) | Land | 23 | 22 | 1,390 | 221 | 559 | 4,239 |
| [Malazan · Kurald Galain](data/kharkanas/map.json) | Land | 2 | 10 | 116 | 17 | 38 | 381 |
| [Malazan · Bauchelain and Korbal Broach](data/necromancers/map.json) | Land | 7 | 6 | 128 | 16 | 37 | 405 |
| [The Second Apocalypse](data/second-apocalypse/map.json) | Land | 7 | 18 | 193 | 32 | 11 | 636 |
| [The Chronicles of Thomas Covenant](data/covenant/map.json) | Land | 10 | 19 | 217 | 29 | 6 | 711 |
| [Empire of Salt · Continental](data/empire-of-salt/map.json) | Land | 3 | 6 | 29 | 5 | 6 | 108 |
| [Empire of Salt · City of Darien](data/empire-of-salt-darien/map.json) | Urban Survey | 3 | 6 | 36 | 8 | 0 | 129 |
| [The Wizard Knight · The Seven Worlds](data/wizard-knight-worlds/map.json) | Elevation (Cosmology) | 2 | 5 | 37 | 6 | 8 | 129 |
| [The Wizard Knight · Mythgarthr](data/wizard-knight-mythgarthr/map.json) | Land | 2 | 5 | 37 | 6 | 3 | 129 |
| [The Books of Babel](data/babel/map.json) | Elevation | 4 | 12 | 104 | 23 | 4 | 351 |
| [Piranesi](data/piranesi/map.json) | Elevation | 1 | 11 | 18 | 3 | 2 | 90 |
| [The Bas-Lag Trilogy · New Crobuzon](data/bas-lag-new-crobuzon/map.json) | Urban Survey | 3 | 9 | 52 | 15 | 0 | 186 |
| [The Bas-Lag Trilogy · Bas-Lag & The Swollen Ocean](data/bas-lag/map.json) | Land | 3 | 8 | 47 | 19 | 3 | 168 |
| [Little, Big](data/little-big/map.json) | Land (Infundibular) | 6 | 12 | 82 | 14 | 3 | 285 |
| [Between Two Fires](data/between-two-fires/map.json) | Land (1348 France) | 1 | 12 | 28 | 3 | 4 | 123 |
| [Coldfire and prequels](data/coldfire/map.json) | Land | 5 | 23 | 134 | 41 | 70 | 474 |
| [The Sun Eater · The Settled Galaxy](data/sun-eater/map.json) | Star Chart | 7 | 24 | 233 | 53 | 112 | 774 |
| [The Sun Eater · Emesh](data/sun-eater-emesh/map.json) | Land (Planetary) | 1 | 4 | 34 | 9 | 3 | 117 |
| [The Sun Eater · Worlds of the Imperium](data/sun-eater-worlds/map.json) | Land (6-Planet Atlas) | 7 | 6 | 106 | 21 | 15 | 339 |
| [The Solar Cycle · Urth](data/urth/map.json) | Land | 5 | 10 | 162 | 33 | 91 | 519 |
| [The Solar Cycle · The Whorl](data/solar-whorl/map.json) | Elevation (Cutaway) | 5 | 8 | 84 | 15 | 13 | 279 |
| [The Solar Cycle · Blue & Green](data/solar-blue-green/map.json) | Land (Twin Worlds) | 3 | 7 | 52 | 11 | 15 | 180 |
| [Dune · Arrakis (Dune)](data/dune-arrakis/map.json) | Land (Polar) | 5 | 7 | 70 | 14 | 15 | 234 |
| [Dune · The Known Universe](data/dune-imperium/map.json) | Star Chart | 6 | 6 | 84 | 14 | 23 | 273 |
| [Foundation · The Galactic Empire](data/foundation/map.json) | Star Chart | 7 | 5 | 67 | 13 | 13 | 219 |
| [Foundation · Trantor](data/foundation-trantor/map.json) | Urban Survey | 6 | 6 | 37 | 7 | 1 | 132 |
| [Hyperion Cantos · The Web of Worlds](data/hyperion-web/map.json) | Star Chart | 4 | 7 | 76 | 19 | 6 | 252 |
| [Hyperion Cantos · Hyperion](data/hyperion/map.json) | Land (Planetary) | 4 | 8 | 66 | 18 | 7 | 225 |
| [The Expanse · The Solar System](data/expanse/map.json) | Orbital | 9 | 9 | 168 | 28 | 16 | 534 |
| [The Expanse · The Ring Gate Network](data/expanse-rings/map.json) | Star Chart | 7 | 7 | 117 | 23 | 5 | 375 |
| [Red Rising · The Solar System](data/red-rising/map.json) | Orbital | 6 | 11 | 210 | 29 | 11 | 666 |
| [Red Rising · Mars & The Institute](data/red-rising-mars/map.json) | Land (Planetary) | 6 | 7 | 135 | 25 | 18 | 429 |
| [Red Rising · Mercury (Helios)](data/red-rising-mercury/map.json) | Land (Planetary) | 3 | 6 | 46 | 10 | 1 | 159 |
| [The Odyssey · The Mediterranean & The Wine-Dark Sea](data/odyssey/map.json) | Land (Classical) | 4 | 11 | 66 | 9 | 17 | 234 |
| [The Divine Comedy · The Three Realms](data/divine-comedy/map.json) | Elevation (Cosmology) | 3 | 12 | 93 | 14 | 52 | 318 |
| [Ulysses](data/ulysses/map.json) | Urban Survey (1904) | 6 | 9 | 59 | 11 | 10 | 207 |
| [The Cemetery of Forgotten Books](data/zafon/map.json) | Urban Survey (1917–60s) | 4 | 14 | 92 | 8 | 0 | 321 |
| [Pirate Freedom](data/pirate-freedom/map.json) | Land (Caribbean) | 1 | 11 | 28 | 9 | 5 | 120 |
| **Total** | | **255** | **535** | **6,779** | **1,200** | **1,607** | **22,080** |

The left explorer drawer switches **Atlas sheets**, **Series**, and single or multi-selected **Volumes** seamlessly in one place. **The Solar Cycle** unifies Gene Wolfe's entire twelve-book saga across *Urth* (*New Sun* + *Urth*), an architectural cutaway of *The Whorl* (*Long Sun* + *Return to the Whorl*), and a dual-panel plate of *Blue & Green* (*Short Sun*); **The Wizard Knight** pairs a seven-tier vertical cosmology (*Elysion* through *Niflheim*) with a continental chart of *Mythgarthr*; **The Bas-Lag Trilogy** pairs an intricate urban survey of *New Crobuzon* (five elevated skyrails, the Ribs, and 70 city blocks) with *Bas-Lag & The Swollen Ocean*; **The Expanse** spans all nine novels across an orbital chart of *The Solar System* and a hub-and-spoke *Ring Gate Network*; **Hyperion Cantos** pairs the *Web of Worlds* (farcaster portals vs. Hawking-drive voyages) with a planetary map of *Hyperion*; **Dune** pairs a north-polar palimpsest of *Arrakis (Dune)* (Books 1–5) with *The Known Universe* star chart (Books 1–6); **Foundation** pairs a galactic spiral chart with a domed urban survey of *Trantor*; **The First Law** pairs *The Circle of the World* (all 10 books) with a 3-panel tactical folio of *Styria, Osrung & The Far Country*; **Empire of Salt** pairs its inland continental theater with an urban survey of *City of Darien*; **Earthsea** charts all six books of Le Guin's island archipelago; **The Odyssey** and **The Divine Comedy** anchor a **Classical & mythic** shelf; and **The Wheel of Time** spans all 15 volumes from *New Spring* through *A Memory of Light*. Multi-sheet and multi-cycle coverage also spans **Malazan** (3 sheets, 6 series), **Red Rising** (3 sheets), **The Sun Eater** (3 sheets), **The Realm of the Elderlings** (16 novels), **The Chronicles of Thomas Covenant** (10 novels), **The Second Apocalypse** (7 novels), **Coldfire** (5 novels), and books-only **A Song of Ice and Fire** (5 novels). This is the publication coverage used on 14 December 2026.

### Beyond continental fantasy

Mythograph extends the same interactive explorer, multi-book merger, playback, comparison and export engine across four distinct cartographic projections:

- **Architectural & Cosmological Elevations (`elevation` — Folio, Blueprint, Ink):** **The Divine Comedy** maps Dante's unbroken Ptolemaic cosmos from Lucifer's frozen pit beneath Jerusalem up Mount Purgatory's seven terraces through the nine Celestial Spheres to the Empyrean (with a live **All 33 Realms** cutaway toggle); **The Books of Babel** renders a 64-Ringdom cutaway of the Tower of Babel with an interactive **All levels** toggle (and `--all-levels` / `allLevels` build option); **The Wizard Knight** renders Gene Wolfe's seven stacked worlds (*Elysion* through *Niflheim*); **The Solar Cycle · The Whorl** pairs a longitudinal cutaway of the rotating generation ship and its axial *Long Sun* with *Viron*; **Piranesi** renders an 18th-century Piranesian cross-section of the three-tiered House alongside a planimetric compass and Modern Britain threshold panel.
- **Historical & Speculative Urban Surveys (`land` with `survey: true`, `layout: "urban"`):** **The Bas-Lag Trilogy · New Crobuzon** charts Miéville's confluence metropolis (160 streets/skyrails/canals, 70 districts); **Ulysses** plots Bloomsday atop a conformal 1:1 1904 Ordnance Survey of Dublin (341 multi-tier streets, 58 blocks); **The Cemetery of Forgotten Books** plots Zafón's Barcelona (371 streets, 80 blocks) plus Paris, Puigcerdà, and Madrid; **Empire of Salt · City of Darien** charts the concentric walled river-city and its Riverfront Chain; **Foundation · Trantor** maps the domed Imperial ecumenopolis and its sub-level grav-tubes.
- **Archipelagic, Polar, Infundibular & Historical Land Cartography:** **Earthsea** maps Ursula K. Le Guin's 88-island archipelago and Four Reaches; **The Odyssey** pairs Bronze Age Mediterranean geography with estimated classical placements for Homer's mythic wanderings; **Dune · Arrakis (Dune)** honors Dorothy de Fontaine's 1965 north-polar projection across five millennia; **Little, Big** visualizes John Drinkwater's *Infundibulum*; **Between Two Fires** maps 1348 Black Death France; **Pirate Freedom** maps the 17th-century Caribbean and Spanish Main.
- **Orbital, Galactic & Companion Planetary Charts (`stars` + `land`):** **The Expanse** pairs a heliocentric *Solar System* orbital chart (all 9 novels) with the *Ring Gate Network* centered on the Slow Zone; **Hyperion Cantos** pairs the *Web of Worlds* (distinguishing farcaster portals from starship runs) with *Hyperion*; **Red Rising** pairs a heliocentric *Solar System* orbital chart with planetary land plates for *Mars & The Institute* and *Mercury (Helios)*; **The Sun Eater** pairs a 173-world *Settled Galaxy* star chart with *Emesh* and *Worlds of the Imperium*; **Foundation** and **Dune** pair galactic realms with surface sheets.

## Evidence and uncertainty

This is an unofficial reader's atlas. The artwork is drawn from geometric data. Its coasts, illustrative mountains and forests, synthetic shading and distances are interpretations. The [Tor preview of Valour](https://cdn.waterstones.com/special/pdf/9780230758469.pdf#page=8), [Tolkien's regional maps](https://tolkiengateway.net/wiki/The_West_of_Middle-earth_at_the_End_of_the_Third_Age) and [Malazan Maps](https://www.malazanmaps.com/maps/) are among the geographical references. **Atlas notes** describes each reconstruction and links its references. **Sources & coverage** on each entry gives book-specific limits and the references used for that entry.

Solid letters identify anchors on the reconstructed map. Open, dashed letters and asterisks identify estimated placements. Some entire maps use estimates. A dashed line connects reported stops in reading order. It may compress a sea voyage, underground passage or magical transition. It does not establish an exact road, a speed, a simultaneous meeting, or a complete list of intermediate stops. Multiple nearby scenes sometimes share a single anchor. A one-pin record documents a location without drawing an unsupported route.

Public previews, chapter guides, rereads, fan indexes, reviews and reader reports vary in reliability. They leave gaps for minor figures and scenes. Group rosters can include people who join or leave partway through. The coverage is selective and has not been checked line by line against the novels. Links can change or reveal events beyond a selected book. Character names, stories and settings belong to their respective creators. The embedded Cormorant fonts carry the [SIL Open Font License](assets/OFL.txt).

## Downloads and print plates

This repository is **source-only** — generated HTML readers, rendered relief rasters and high-resolution raster plates are built by CI and published as release artifacts rather than checked into Git:

- **Live PWA:** [spincyc.github.io/mythograph](https://spincyc.github.io/mythograph/) serves a fast lazy-loaded web app with SVG thumbnails, compact search, cacheable external WOFF2 fonts, dual-tier WebP relief (2,800 × 1,920 overview + 5,600 × 3,840 HD zoom), and offline PWA caching.
- **Standalone offline HTML bundles ([Releases](https://github.com/spincyc/mythograph/releases)):** Download `mythograph-vector.html` (~4.3 MiB, all 46 worlds with Parchment/Folio/Starlight and Ink styles) or any per-collection full-relief bundle (`offline-<collection>.html`).
- **8,400 × 5,760 print plate packs ([Releases](https://github.com/spincyc/mythograph/releases)):** Each `plates-<id>.tar.zst` contains three 8,400 × 5,760 world plates (Parchment/Relief/Ink for land & urban; Starlight/Survey/Ink for stars; Folio/Blueprint/Ink for elevation, with lossless 8-bit grayscale `ink.png`). For any single regional or character journey sheet, use the reader's **Export** button or `node tools/export.js`.

## Build your own atlas

Use Node.js 26 from the repository root. The JavaScript uses only Node built-ins. The examples, `tools/check.js`, and any `--vector-only` atlas build completely offline with Node alone — no Python required.

```sh
# Start with one small editable JSON map.
node tools/build.js --spec examples/island.json --out .scratch/island.html

# Add a second map and an engine that supplies a fourth style (Indigo).
node tools/build.js --spec examples/collection.json --engine examples/custom-engine --out .scratch/coast.html

# Build a lightweight vector-only offline reader of all 46 worlds (~4.3 MiB, Node-only).
node tools/build.js --vector-only --out .scratch/mythograph-vector.html

# Build a single-collection full-relief offline reader (or select specific map IDs).
node tools/build.js --collection "The Wheel of Time" --out .scratch/wheel-of-time.html
node tools/build.js urth sun-eater --out .scratch/science.html

# Enable all elevation levels (e.g., all 64 Ringdoms of The Tower of Babel).
node tools/build.js babel --all-levels --out .scratch/babel-all-levels.html

# Validate all maps and build the lazy-loaded PWA static site.
node tools/check.js
node tools/build.js --site .scratch/site
```

Open any standalone `.html` file directly in a browser, or serve `.scratch/site/` over HTTP. Both examples also work with the stock engine; `--engine examples/custom-engine` adds the **Indigo** style from [40-indigo.json](examples/custom-engine/styles/40-indigo.json).

| To change | Edit |
| --- | --- |
| An individual map or its book order | Its manifest, for example [Urth](data/urth/map.json), and the JSON it references |
| Which maps appear, and in what order | [Collection](data/collection.json) |
| Reader title, route appearance, export sizes, framing, or default `allLevels` | [Engine settings](engine/atlas.json) or a separate [override directory](examples/custom-engine/) |
| Colors, symbols, layer visibility, typography and stroke weights | [Style definitions](engine/styles/) |
| How an element is drawn across all maps | [Rendering modules](atlas/render/), [Canvas modules](atlas/canvas/) or [journeys](atlas/journeys.js) |
| How users explore the compiled data | [Reader modules](atlas/reader/), [HTML template](atlas/index.html) and [CSS](atlas/reader.css) |

See the [map specification](docs/maps.md) and [style guide](docs/styles.md) for all available fields, examples and extension points.

### Terrain, packaging and verification

To render fresh shaded relief rasters locally, either bootstrap pre-rendered reliefs in seconds from the latest GitHub Release (requires only Python stdlib + `zstd`):

```sh
python3 tools/fetch-relief.py
```

or install the minimal terrain renderer dependencies ([requirements-terrain.txt](requirements-terrain.txt): pure NumPy + Pillow, no SciPy or Playwright required):

```sh
python3 -m venv .scratch/venv
. .scratch/venv/bin/activate
python -m pip install -r requirements-terrain.txt
export PYTHON=python
```

For optional browser smoke tests ([tools/smoke.py](tools/smoke.py), [tests/example.py](tests/example.py)), install the full [requirements.txt](requirements.txt) (which adds Playwright). Packaging ([tools/world.py](tools/world.py)) drives system Chromium directly over CDP without Playwright.

The compiler hashes the terrain geometry, climate profile, [tools/relief.py](tools/relief.py), and [requirements-terrain.txt](requirements-terrain.txt) pins to key `.scratch/relief-cache/`. **Changing ridges, rivers, hills, coastlines, lakes, deserts, marshes, or climate automatically invalidates and regenerates relief** (emitting both 5,600 × 3,840 print WebP and 2,800 × 1,920 web WebP in a single pass). Changing labels, settlements, roads, passages, or journeys reuses the cached relief. A flat chart without ridges, rivers, or hills uses the style's paper color, and `--vector-only` (or `styleOrder` in [engine settings](docs/maps.md#engine-settings)) skips relief rasters entirely.

```sh
# Preview the output plan before rendering files.
node tools/export.js --plan
node tools/export.js --plan --world-only
node tools/export.js .scratch/sheets --spec examples/collection.json --engine examples/custom-engine

# Render and verify 8,400 × 5,760 world print plates (default: plates only, no sheets.tar.zst).
tools/package.sh urth
python tools/verify.py urth
# Opt in to also archiving all regional & journey SVGs into sheets.tar.zst:
tools/package.sh --with-sheets urth

# Test the compiler, relief cache, deterministic builds and rendering.
node --test tests/*.test.js
node tools/check.js
node tools/check.js --all-levels
```

The HTML builder, checker, SVG exporter, packaging and verification accept `--spec FILE`, `--engine DIR`, `--all-levels`, and optional map IDs. With no IDs the full input collection is selected. `tools/build.js` also accepts `--site DIR`, `--out FILE`, `--vector-only` (`--no-relief`), `--collection TITLE`, and `--no-minify`. `tools/export.js` also accepts `--world-only` to emit only `world.svg` per style. Packaging and verification default to `maps/` and accept `--out DIR`.

`tools/check.js` runs completely offline with Node alone (no relief rendering required), validates referenced locations, sources, rosters, geometry, crops, names and export paths, and exercises every style (including `allLevels: true` on multi-level elevation charts). Verification checks packaged plate formats, exact dimensions, pixel integrity (including lossless 8-bit grayscale `ink.png` plates), and — when `sheets.tar.zst` is present — streams the archive to compare the SHA-256 of every SVG against a fresh render.

### Publishing to GitHub Pages and Releases

- **GitHub Pages ([.github/workflows/pages.yml](.github/workflows/pages.yml)):** Runs `node --test tests/*.test.js` and `tools/check.js` on both collections, caches `.scratch/relief-cache/` across builds, builds the lean static PWA sites (`_site` and `_site/examples`), enforces strict payload budgets (`index.html < 35 KB`, `manifest.json < 350 KB`, `search.json < 1.2 MB`), and deploys to GitHub Pages on pushes to `main`. For a fork, select **GitHub Actions** in **Settings → Pages → Build and deployment**.
- **GitHub Releases ([.github/workflows/release.yml](.github/workflows/release.yml)):** Triggered on `v*` tags or manual `workflow_dispatch`. Builds and attaches `mythograph-vector.html`, per-collection `offline-<slug>.html` readers, deterministic `relief-cache.tar.zst` (consumed by `tools/fetch-relief.py`), `SHA256SUMS`, and optionally 8,400 × 5,760 `plates-<id>.tar.zst` print plate packs.

### Reproducibility

Map and book order come from explicit arrays. Map sources contain no executable code, paths to background images or style-specific drawing instructions. The compiler expands references, checks the data and attaches independent layout and style settings. Browser downloads and command-line exports share the same SVG renderer. Builds embed no local paths, timestamps or random identifiers (even the PWA service worker cache key is a deterministic SHA-256 of its shell assets). Procedural marks use fixed seeds. Package archives use sorted names, fixed modes, timestamps and ownership.

Repeated builds with the same inputs and toolchain produce byte-identical outputs. Preserve array and drawing order when editing a specification. For reproducible raster pixels use the same Chromium, system fonts, Python dependencies and platform. Archive compression can vary across Zstandard versions.
