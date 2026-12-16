# Mythograph

**[Explore Mythograph](https://spincyc.github.io/mythograph/)** · [Download offline bundles & print plates (Releases)](https://github.com/spincyc/mythograph/releases) · [Try the example atlas](https://spincyc.github.io/mythograph/examples/)

Mythograph is an interactive atlas of imagined worlds. Trace a character's journey book by book, compare up to eight travelers simultaneously or export a high-resolution map. The same engine turns your own JSON maps into standalone offline readers or lazy-loaded static web apps.

The [web reader](https://spincyc.github.io/mythograph/) loads sheets as you open them. Use **Save offline** to cache the library or download a standalone edition from [Releases](https://github.com/spincyc/mythograph/releases).

To create a map, try the [example atlas](https://spincyc.github.io/mythograph/examples/) and follow the [map specification guide](docs/maps.md). [Style definitions](docs/styles.md) apply across maps.

**Expect spoilers throughout.** Names, relationships, annotations, search results and sources can reveal the end of a work. Volume selection changes the emphasis of a sheet.

[![Mythograph library of fifty-three literary, classical, fantasy, historical, and science-fiction worlds](docs/library.jpg)](https://spincyc.github.io/mythograph/)

## Finding your way

- **Browse** the catalogue in master-detail **Index** or **Plates** view with instant crisp SVG thumbnails. Filter live by collection, author, series, category, region, or chart mode (**Land**, **Urban Survey**, **Orbital & Star**, **Elevation**, **Genealogy**, **Timeline**, **Diagrams** — matching across companion sheets too), sort by curated order, title, author, volumes/parts, or entries, and preview styles inside the live spotlight plate.
- **Search** with `Ctrl+K` or `/`. Try *Dorin Rav*, *Cotillion*, *Cutter* or *Lady Stoneheart*. Search within an open world or the whole library. Select a person, event, or diagram stop to open its card and inspect its sources.
- **Explore** edge-to-edge at native HiDPI resolution with the arrow keys, pinch or scroll to zoom, and `Home` to fit the view. Toggle the explorer drawer with `B`. Use the unified top toolbar for **Map Style** (**Relief**, **Parchment**, **Ink**, **Starlight**, **Blueprint**, **Pedigree**, **Chronicle**, **Folio**, **Obsidian**), the chart-aware searchable **Regions / Zones** popover, **Display** configurator presets (`Full`, `Routes`, `Atlas`, `Minimal`) and layer toggles, the live **All levels** toggle on multi-tier cutaways, and the **Key** popover. URL hashes deep-link directly to individual worlds and companion sheets.
- **Select** companion sheets, a series and one or more books, parts or seasons. A whole-work overview already includes the parts. The reader keeps these selections separate, while persisting display preferences as you switch companion sheets within the same work.
- **Follow** one traveler across their appearances. For verified alternate identities the reader keeps the local spelling on each segment. Select **Identity & kin** to inspect changes, family, hosts and related figures.
- **Compare** up to eight routes with `+`, or click **Expand** on a group to display its shared trunk alongside member branches. Step through individual stops (`[` / `]`), press `Space` for playback, or use **Sync all** to compare progress. A shared step number does not imply a simultaneous meeting.
- **Export map** saves the whole world, a region, a framed journey or your current view. Choose SVG for scalable linework or PNG at 4,096 or 8,400 pixels on the long edge. During a journey, choose the part already covered or the full itinerary.

![Comparing Corban and Veradis in Malice](docs/journeys.jpg)

## Visual studies

Open **Visual studies** to follow the same person through different names in *Malazan*, separate the words of a book from the copy that travels in *Dark*, or trace eight recurring words in Psalm 118. The [eight studies and findings](docs/visual-studies.md) include a movable engraving, an exchange of letters and a score for the punctuation of *Ulysses*. Each study works offline.

## Douay-Rheims Bible

The complete atlas includes a [Bible reader and source guide](docs/bible.md). Open **Douay-Rheims Bible** in the catalogue or search for *John 3:16*. Read the 73 books of the 1899 American Edition alongside passage timelines, maps, family connections, relationships and chapter charts. **Compare passages across books** puts parallel accounts and differences in wording, chronology and descent together with their verses.

Choose **Travelers** to follow Abraham, Paul or David, or follow Israel from Exodus to Josue. The map includes 165 itineraries and 425 shorter passage journeys. [Link verses](docs/bible.md#linking-your-own-verses) lets you assemble a path from individual verses and ranges of stops across books.

The text covers all 35,811 numbered verses. The name index, kinship proposals and map locations are selective. Unplaced stops interrupt journeys. The standalone atlas includes the reader and text offline.

## Collection

The 53 literary and screen collections have **161 sheets** and **1,208 regional or diagram views** across **284 unique titles** (651 compiled selection records: 349 geographical selections, 18 genealogy guides, and 284 timeline selections, plus 16 analytical diagram plates). These counts include companion sheets, overviews, parts and seasons. Alongside the 74 geographical sheets tabulated below, Mythograph ships **18 genealogies**, **53 timelines** across 5 visual archetypes, and **16 interactive analytical diagrams (`diagram`)** across **8 generalized v3 visual archetypes** (`matrix`, `flow`, `cosmology`, `epistemic`, `faction-board`, `phase-space`, `mandala`, `cast-hierarchy`) rendered in **Folio**, **Obsidian**, and **Ink** themes. See the [representation index](docs/representations.md) for genealogies and analytical diagrams, and the [chronology guide](docs/chronology.md) for individual timelines.

| Map set | Chart | Selections | Regions | Entries | Groups included | Single locations | SVG sheets |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [The Lord of the Rings · Middle-earth](data/middle-earth/map.json) | Land | 4 | 46 | 310 | 58 | 84 | 1,071 |
| [The Lord of the Rings · Beleriand (First Age)](data/middle-earth-beleriand/map.json) | Land | 4 | 12 | 81 | 10 | 5 | 282 |
| [The Wheel of Time](data/wheel-of-time/map.json) | Land | 15 | 18 | 352 | 49 | 63 | 1,113 |
| [A Song of Ice and Fire](data/asoiaf/map.json) | Land | 8 | 21 | 250 | 38 | 42 | 816 |
| [The First Law · Circle of the World](data/first-law/map.json) | Land | 10 | 11 | 219 | 23 | 33 | 693 |
| [The First Law · Styria, Osrung & Far Country](data/first-law-theaters/map.json) | Land (3-Panel) | 5 | 3 | 69 | 9 | 4 | 219 |
| [The Realm of the Elderlings](data/elderlings/map.json) | Land | 16 | 20 | 330 | 55 | 48 | 1,053 |
| [Earthsea · The Archipelago & The Reaches](data/earthsea/map.json) | Land (Archipelago) | 6 | 13 | 130 | 30 | 29 | 432 |
| [The Faithful and the Fallen & Of Blood and Bone](data/banished/map.json) | Land | 7 | 24 | 510 | 109 | 107 | 1,605 |
| [Malazan world](data/malazan/map.json) | Land | 23 | 22 | 1,390 | 221 | 559 | 4,239 |
| [Malazan · Kurald Galain](data/kharkanas/map.json) | Land | 2 | 10 | 116 | 17 | 38 | 381 |
| [Malazan · Bauchelain and Korbal Broach](data/necromancers/map.json) | Land | 7 | 6 | 128 | 16 | 37 | 405 |
| [The Black Company](data/black-company/map.json) | Land | 10 | 12 | 148 | 18 | 1 | 483 |
| [The Second Apocalypse](data/second-apocalypse/map.json) | Land | 7 | 18 | 193 | 32 | 11 | 636 |
| [The Chronicles of Thomas Covenant](data/covenant/map.json) | Land | 10 | 19 | 217 | 29 | 6 | 711 |
| [The Elric Saga · The Young Kingdoms](data/elric/map.json) | Land | 6 | 12 | 93 | 25 | 9 | 318 |
| [Empire of Salt · Continental](data/empire-of-salt/map.json) | Land | 3 | 6 | 29 | 5 | 6 | 108 |
| [Empire of Salt · City of Darien](data/empire-of-salt-darien/map.json) | Urban Survey | 3 | 6 | 36 | 8 | 0 | 129 |
| [The Green Bone Saga · Janloon](data/green-bone-janloon/map.json) | Urban Survey | 3 | 9 | 48 | 7 | 9 | 174 |
| [The Green Bone Saga · Kekon & The Global Theater](data/green-bone/map.json) | Land | 3 | 8 | 43 | 9 | 20 | 156 |
| [The Wizard Knight · The Seven Worlds](data/wizard-knight-worlds/map.json) | Elevation (Cosmology) | 2 | 5 | 38 | 6 | 9 | 132 |
| [The Wizard Knight · Mythgarthr](data/wizard-knight-mythgarthr/map.json) | Land | 2 | 5 | 38 | 6 | 3 | 132 |
| [The Sorcerer's House · Baxendale House](data/sorcerers-house/map.json) | Elevation | 1 | 8 | 25 | 8 | 0 | 102 |
| [Gormenghast · Gormenghast Castle](data/gormenghast/map.json) | Elevation | 3 | 9 | 48 | 9 | 1 | 174 |
| [Gormenghast · Gormenghast & The Outer World](data/gormenghast-outer/map.json) | Land | 3 | 8 | 38 | 10 | 4 | 141 |
| [The Books of Babel](data/babel/map.json) | Elevation | 4 | 12 | 104 | 23 | 4 | 351 |
| [Piranesi](data/piranesi/map.json) | Elevation | 1 | 11 | 18 | 3 | 2 | 90 |
| [The Bas-Lag Trilogy · New Crobuzon](data/bas-lag-new-crobuzon/map.json) | Urban Survey | 3 | 9 | 52 | 15 | 0 | 186 |
| [The Bas-Lag Trilogy · Bas-Lag & The Swollen Ocean](data/bas-lag/map.json) | Land | 3 | 8 | 47 | 19 | 3 | 168 |
| [Little, Big](data/little-big/map.json) | Land (Infundibular) | 6 | 12 | 82 | 14 | 3 | 285 |
| [The Ægypt Cycle · Faraway Hills & Renaissance Europe](data/aegypt/map.json) | Land (2-Panel) | 4 | 9 | 84 | 17 | 8 | 282 |
| [Between Two Fires](data/between-two-fires/map.json) | Land (1348 France) | 1 | 12 | 28 | 3 | 4 | 123 |
| [Coldfire and prequels](data/coldfire/map.json) | Land | 5 | 23 | 134 | 41 | 70 | 474 |
| [The Dying Earth · Ascolais & The Overworld](data/dying-earth/map.json) | Land | 4 | 11 | 72 | 19 | 13 | 252 |
| [The Solar Cycle · Urth](data/urth/map.json) | Land | 5 | 10 | 162 | 33 | 91 | 519 |
| [The Solar Cycle · The Whorl](data/solar-whorl/map.json) | Elevation (Cutaway) | 5 | 8 | 83 | 15 | 13 | 276 |
| [The Solar Cycle · Blue & Green](data/solar-blue-green/map.json) | Land (Twin Worlds) | 3 | 7 | 52 | 11 | 15 | 180 |
| [The Sun Eater · The Settled Galaxy](data/sun-eater/map.json) | Star Chart | 7 | 24 | 233 | 53 | 112 | 774 |
| [The Sun Eater · Emesh](data/sun-eater-emesh/map.json) | Land (Planetary) | 1 | 4 | 34 | 9 | 3 | 117 |
| [The Sun Eater · Worlds of the Imperium](data/sun-eater-worlds/map.json) | Land (6-Planet Atlas) | 7 | 6 | 106 | 21 | 15 | 339 |
| [The Broken Earth · The Stillness](data/broken-earth/map.json) | Land | 3 | 10 | 69 | 14 | 4 | 240 |
| [Dune · Arrakis (Dune)](data/dune-arrakis/map.json) | Land (Polar) | 5 | 10 | 70 | 14 | 15 | 243 |
| [Dune · The Known Universe](data/dune-imperium/map.json) | Star Chart | 6 | 6 | 84 | 14 | 23 | 273 |
| [Foundation · The Galactic Empire](data/foundation/map.json) | Star Chart | 7 | 5 | 67 | 13 | 13 | 219 |
| [Foundation · Trantor](data/foundation-trantor/map.json) | Urban Survey | 6 | 6 | 37 | 7 | 1 | 132 |
| [Hyperion Cantos · The Web of Worlds](data/hyperion-web/map.json) | Star Chart | 4 | 7 | 76 | 19 | 6 | 252 |
| [Hyperion Cantos · Hyperion](data/hyperion/map.json) | Land (Planetary) | 4 | 8 | 66 | 18 | 7 | 225 |
| [Remembrance of Earth's Past · Solar System & Bunker Era](data/three-body-sol/map.json) | Orbital | 3 | 9 | 57 | 8 | 12 | 201 |
| [Remembrance of Earth's Past · Trisolaris & Dark Forest](data/three-body-galaxy/map.json) | Star Chart | 3 | 8 | 37 | 3 | 5 | 138 |
| [The Expanse · The Solar System](data/expanse/map.json) | Orbital | 9 | 9 | 168 | 28 | 16 | 534 |
| [The Expanse · The Ring Gate Network](data/expanse-rings/map.json) | Star Chart | 7 | 7 | 117 | 23 | 5 | 375 |
| [Firefall · Sol to the Oort Cloud](data/firefall/map.json) | Orbital | 2 | 8 | 30 | 11 | 0 | 117 |
| [The Rifters Trilogy · Beebe Station & Juan de Fuca Abyss](data/rifters-abyss/map.json) | Elevation (Subsea) | 3 | 8 | 12 | 3 | 2 | 63 |
| [The Rifters Trilogy · Pacific Northwest & The Maelstrom](data/rifters/map.json) | Land | 3 | 8 | 36 | 21 | 7 | 135 |
| [Red Rising · The Solar System](data/red-rising/map.json) | Orbital | 6 | 11 | 210 | 29 | 11 | 666 |
| [Red Rising · Mars & The Institute](data/red-rising-mars/map.json) | Land (Planetary) | 6 | 7 | 135 | 25 | 18 | 429 |
| [Red Rising · Mercury (Helios)](data/red-rising-mercury/map.json) | Land (Planetary) | 3 | 6 | 46 | 10 | 1 | 159 |
| [The Odyssey · The Mediterranean & The Wine-Dark Sea](data/odyssey/map.json) | Land (Classical) | 4 | 11 | 66 | 9 | 17 | 234 |
| [The Divine Comedy · The Three Realms](data/divine-comedy/map.json) | Elevation (Cosmology) | 3 | 12 | 93 | 14 | 52 | 318 |
| [Journey to the West · Chang'an to Vulture Peak](data/journey-to-the-west/map.json) | Land (Silk Road) | 4 | 11 | 84 | 11 | 16 | 288 |
| [Moby-Dick · The Whaling Grounds](data/moby-dick/map.json) | Land (Global Ocean) | 3 | 10 | 49 | 13 | 6 | 180 |
| [Ulysses](data/ulysses/map.json) | Urban Survey (1904) | 6 | 9 | 59 | 11 | 10 | 207 |
| [Mrs Dalloway · London (1923)](data/mrs-dalloway/map.json) | Urban Survey (1923) | 4 | 9 | 52 | 12 | 16 | 186 |
| [The Cemetery of Forgotten Books](data/zafon/map.json) | Urban Survey (1917–60s) | 4 | 14 | 92 | 8 | 0 | 321 |
| [Pirate Freedom](data/pirate-freedom/map.json) | Land (Caribbean) | 1 | 11 | 28 | 9 | 5 | 120 |
| [Blood Meridian · US–Mexico Borderlands](data/blood-meridian/map.json) | Land (1849–1878) | 1 | 10 | 28 | 9 | 5 | 117 |
| [The Border Trilogy · Texas, New Mexico & Mexico](data/border-trilogy/map.json) | Land (1939–1952) | 3 | 10 | 47 | 10 | 16 | 174 |
| [Suttree · Knoxville & Tennessee River](data/suttree/map.json) | Urban Survey (1951) | 1 | 9 | 26 | 5 | 0 | 108 |
| [Outer Dark · Appalachian Hollows & Roads](data/outer-dark/map.json) | Land | 1 | 8 | 19 | 4 | 0 | 84 |
| [Gravity's Rainbow · Wartime London & The Zone](data/gravitys-rainbow/map.json) | Land (1944–1945) | 4 | 10 | 67 | 9 | 4 | 234 |
| [Mason & Dixon · Voyages & Survey of the Line](data/mason-dixon/map.json) | Land (2-Panel) | 3 | 9 | 46 | 13 | 2 | 168 |
| [Vineland · Northern California & Vineland County](data/vineland/map.json) | Land (2-Panel) | 1 | 9 | 28 | 4 | 0 | 114 |
| [Inherent Vice · Gordita Beach & Los Angeles](data/inherent-vice/map.json) | Urban Survey (1970) | 1 | 9 | 26 | 3 | 0 | 108 |
| [Dark · Winden](data/dark-winden/map.json) | Urban Survey | 3 | 7 | 21 | 0 | 0 | 87 |
| **Total** | | **349** | **798** | **8,318** | **1,507** | **1,779** | **27,570** |

The geographic table counts each book, season, part or overview once per map. A single-location record marks a scene for which there is no defensible itinerary. SVG totals include the entire map, named regions and individual or group exports in each style.

### Beyond continental fantasy

- **Analytical diagrams (`diagram` — Folio, Obsidian, Ink):** Powered by the shared `AtlasScene` declarative SVG/Canvas2D engine (`atlas/render/diagram-00-scene.js` + `atlas/canvas/diagram.js`), delivering vector-identical SVG export and 60fps HiDPI Canvas2D rendering with interactive hover highlights, clickable scholarly callouts, `preferDark` dark-default plates, and Display Configurator layer toggles across **8 generalized archetypes × 2 canonical plates (16 live sheets)**: **Schema Matrix** (*Ulysses* 18-Episode Linati/Gilbert + *Wandering Rocks*, *Moby-Dick* 9-Ship Gam & Cetology), **Attrition Flow** (*Blood Meridian* Glanton Gang Minard Flow, *Malazan* Coltaine's Chain of Dogs), **Cosmology & Deck** (*Malazan* Warrens & Deck of Dragons, *The Second Apocalypse* Metaphysics & Sorcery), **Epistemic Containment** (*The Solar Cycle* Consciousness & Confidence Ledger, *Piranesi* The Sixteen & Memory Ledger), **Evidence & Faction Board** (*Inherent Vice* Golden Fang 5-Facet Web, *The First Law* Valint & Balk Debt Board), **Phase Space** (*Firefall* Intelligence × Consciousness, *Remembrance of Earth's Past* Dark Forest Deterrence & 10D→0D Collapse), **Cyclical & Focalization Mandala** (*Mrs Dalloway* Big Ben 18-Hour Relay, *Dark* 33-Year Triquetra & Bootstrap Objects), and **Stratified Caste Hierarchy** (*Red Rising* 14-Color Pyramid & Eidmi, *Journey to the West* Three-Realm Celestial Bureaucracy & Wuxing Alchemy).
- **Genealogies (`genealogy` — Pedigree, Obsidian, Ink):** The **People & entities** index on 18 genealogies (708 cards, 558 named forms) traces named identities, kinship, adoption, host relationships, composites and alternate worlds, separating structural pedigrees from toggleable ontological and temporal overlays. A shared name alone cannot establish an identity. Diagram tours highlight entries without adding invented relationships.
- **Timelines (`timeline` — Chronicle, Blueprint, Ink):** **Event index** opens the 53 timelines (2,338 events, 591 links) by scene across five archetypes (`chronicle`, `braid`, `clock`, `warp`, `cycle`). For a narrative plot, switch between **Reading order** and **Story order**. Select **Links** to trace journeys through time, causation and alternate outcomes. Open the chronology note for the scale and its limits.
- **Elevations, urban surveys, and orbital/star charts (`elevation`, `land` with `survey: true`, `stars`):** Charts of buildings, oceans, cities, planets and stars use the same selection controls. Open the vertical view of the station in *Starfish* (**Folio**, **Blueprint**, **Ink**), compare three seasons in Winden, or follow the forty-four letters of *The Sorcerer’s House*.

## Evidence and uncertainty

For the current inventory, see the [integration plan](docs/integration-plan.md), [source-by-source reviews](docs/readings/by-source.md) and [visual audit](docs/visual-review.md). The collection tables above describe an earlier release. The design studies and proposed works are editorial previews.

This is an unofficial reader's atlas. The artwork is drawn from geometric data. Its coasts, illustrative mountains and forests, synthetic shading and distances are interpretations. The [Tor preview of Valour](https://cdn.waterstones.com/special/pdf/9780230758469.pdf#page=8), [Tolkien's regional maps](https://tolkiengateway.net/wiki/The_West_of_Middle-earth_at_the_End_of_the_Third_Age) and [Malazan Maps](https://www.malazanmaps.com/maps/) are among the geographical references. **Atlas notes** describe each reconstruction and links its references. An event or character card lists its passage and references. Source links support the scene. Reconstructed dates and proposed connections remain interpretations where indicated.

Solid letters identify anchors on the reconstructed map. Open, dashed letters and asterisks identify estimated placements. Some entire maps use estimates. A dashed line connects reported stops in the order stated for that route. It may compress a sea voyage, underground passage or magical transition. It does not establish an exact road, a speed, a simultaneous meeting, or a complete list of intermediate stops. Multiple nearby scenes sometimes share a single anchor. A one-pin record documents a location without drawing an unsupported route.

Public previews, chapter guides, rereads, fan indexes, reviews and reader reports vary in reliability. They leave gaps for minor figures and scenes. Group rosters can include people who join or leave partway through. The coverage is selective and has not been checked line by line against the novels. Links can change or reveal events beyond a selected book. Character names, stories and settings belong to their respective creators. The embedded Cormorant fonts carry the [SIL Open Font License](assets/OFL.txt).

## Downloads and print plates

This repository is **source-only** — generated HTML readers, rendered relief rasters and high-resolution raster plates are built by CI and published as release artifacts rather than checked into Git:

- **Live PWA:** [spincyc.github.io/mythograph](https://spincyc.github.io/mythograph/) serves a fast lazy-loaded web app with SVG thumbnails, compact search, cacheable external WOFF2 fonts, dual-tier WebP relief (2,800 × 1,920 overview + 5,600 × 3,840 HD zoom), and offline PWA caching.
- [Standalone offline readers](https://github.com/spincyc/mythograph/releases) include a vector edition (`mythograph-vector.html`, covering all 53 collections / 161 sheets plus the Douay-Rheims Bible companion and Visual studies) and individual collections with relief where available.
- **8,400 × 5,760 print plate packs ([Releases](https://github.com/spincyc/mythograph/releases)):** Each `plates-<id>.tar.zst` contains three 8,400 × 5,760 world plates (Parchment/Relief/Ink for land & urban; Starlight/Survey/Ink for stars; Folio/Blueprint/Ink for elevation; Pedigree/Obsidian/Ink for genealogy; Chronicle/Blueprint/Ink for timelines; Folio/Obsidian/Ink for analytical diagrams, with lossless 8-bit grayscale `ink.png`). For any single regional or character journey sheet, use the reader's **Export** button or `node tools/export.js`.

## Build your own atlas

Use Node.js 26 from the repository root. The JavaScript uses only Node built-ins. The examples, `tools/check.js`, and any `--vector-only` atlas build completely offline with Node alone — no Python required.

```sh
# Start with one small editable JSON map.
node tools/build.js --spec examples/island.json --out .scratch/island.html

# Add a second map and an engine that supplies a fourth style (Indigo).
node tools/build.js --spec examples/collection.json --engine examples/custom-engine --out .scratch/coast.html

# Build the complete vector reader (all 53 collections / 161 sheets) with Node alone.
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
