# The Fantasy Atlas

Open [atlas.html](atlas.html) in a browser. The file contains the entire reader, artwork, fonts, journey data and source index. You can copy it to another computer and use it offline. Following a reference opens an external site.

**Spoilers** appear when you search or select a volume. The first view of each world shows its geography with no journeys selected. The slider reveals the route in stages, but the accompanying text covers the whole book.

[![Library of six fantasy settings](docs/library.jpg)](atlas.html)

## Finding your way

- **Search** the library for a traveler, group, book, region or place. Try *Corban*, *Darujhistan* or *Matachin Tower*. Search inside an open collection to narrow the results. A visit opens the first occurrence of that place in the chosen itinerary.
- **Explore** by dragging, scrolling or pinching. Double-click to zoom. Focus the map to pan with the arrow keys, zoom with + or −, and fit the selection with Home. Switch styles without losing your position.
- **Follow** a traveler or group through a volume. Tap a letter on the map to see who visited and when. A repeated letter in the list means a return visit. Step through the route or choose **Full route** to see it all.
- **Compare** two journeys from the same book. Select a stop in either list to control that journey. Open a group member's name to switch to their own entry. The **Follow** list links matching names across books in the selected series.
- **Export map** saves the whole world, a region, a framed journey or your current view. Choose SVG for scalable linework or PNG at 4,096 or 8,400 pixels on the long edge. During a journey, choose the part already covered or the full itinerary. A large PNG may need substantial browser memory.

![Comparing Corban and Veradis in Malice](docs/journeys.jpg)

## Collection

The atlas covers 56 volumes across six collections, with 164 regional views. An entry counts an individual or group in one volume. A person can appear in several volumes or have distinct entries for different periods. Of 2,895 entries, 1,798 have multiple stops and 1,097 have one documented location. The 9,045 visits include returns.

| Map set | Volumes | Regions | Entries | Groups included | Single locations | SVG sheets |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [The Faithful and the Fallen](maps/banished/) | 4 | 24 | 450 | 92 | 107 | 1,425 |
| [The Lord of the Rings](maps/middle-earth/) | 3 | 46 | 282 | 56 | 83 | 987 |
| [Malazan world](maps/malazan/) | 23 | 22 | 1,390 | 221 | 559 | 4,239 |
| [Malazan · Kurald Galain](maps/kharkanas/) | 2 | 10 | 116 | 17 | 38 | 381 |
| [Malazan · Bauchelain and Korbal Broach](maps/necromancers/) | 7 | 6 | 128 | 16 | 37 | 405 |
| [Coldfire and prequels](maps/coldfire/) | 5 | 23 | 134 | 41 | 70 | 474 |
| [The Sun Eater](maps/sun-eater/) | 7 | 23 | 233 | 53 | 112 | 771 |
| [The Book of the New Sun and coda](maps/urth/) | 5 | 10 | 162 | 33 | 91 | 519 |
| **Total** | **56** | **164** | **2,895** | **529** | **1,097** | **9,201** |

The **Series** menu under Malazan switches among the ten *Book of the Fallen* novels, six *Novels of the Malazan Empire*, four *Path to Ascendancy* books, three *Tales of Witness*, two *Kharkanas* novels and seven novellas. This is the publication coverage used on 13 December 2026. The ancient setting has its own geography. The novellas use six independent diagrams. Distance and direction across panel boundaries have no meaning.

Under Coldfire, the main trilogy begins with *Black Sun Rising*. The prequel selection covers *Nightborn* and *Dominion*. The prequels use the trilogy's landmark names.

### Science fantasy

The two science fantasy collections use the same search, comparison, playback and export tools. They use different conventions for place and time.

- **The Sun Eater** covers the seven main novels. The chart uses 173 objects, including 35 large markers positioned from the [Galactic Map](https://www.suneater.wiki/books/index-of-worlds/page/galactic-map). Secondary positions use the [index of worlds](https://www.suneater.wiki/books/helpful-links/page/index-of-worlds) and journey context. Bodies in a system are separated to make them legible. Distances, apparent intersections and straight lines cannot establish flight paths or elapsed time. The entries distinguish established dates, intervening campaigns, recollections and lived time when evidence permits. Unlocated ships and battles stay in the notes.
- **The Book of the New Sun** covers the four original books. Choose the coda from **Series** for *The Urth of the New Sun*. Severian's visits in different eras have separate itineraries. The map uses pre-flood geography across eras. The river reconstruction follows [Lexicon Urthus](https://www.siriusfiction.com/lexicon.html), with the disagreement over the Fons described in Atlas notes. The chart omits Yesod, interstellar passages, Madregot and the new geography of Ushas.

## Evidence and uncertainty

This is an unofficial reader's atlas. The artwork is drawn from geometric data. Its coasts, illustrative mountains and forests, synthetic shading and distances are interpretations. The [Tor preview of Valour](https://cdn.waterstones.com/special/pdf/9780230758469.pdf#page=8), [Tolkien's regional maps](https://tolkiengateway.net/wiki/The_West_of_Middle-earth_at_the_End_of_the_Third_Age) and [Malazan Maps](https://www.malazanmaps.com/maps/) are among the geographical references. **Atlas notes** describes each reconstruction and links its references. **Sources & coverage** on each entry gives book-specific limits and the references used for that entry.

Solid letters identify anchors on the reconstructed map. Open, dashed letters and asterisks identify estimated placements. Some entire maps use estimates. A dashed line connects reported stops in reading order. It may compress a sea voyage, underground passage or magical transition. It does not establish an exact road, a speed, a simultaneous meeting, or a complete list of intermediate stops. Multiple nearby scenes sometimes share a single anchor. A one-pin record documents a location without drawing an unsupported route.

Public previews, chapter guides, rereads, fan indexes, reviews and reader reports vary in reliability. They leave gaps for minor figures and scenes. Group rosters can include people who join or leave partway through. The coverage is selective and has not been checked line by line against the novels. Links can change or reveal events beyond a selected book. Character names, stories and settings belong to their respective creators. The embedded Cormorant fonts carry the [SIL Open Font License](assets/OFL.txt).

## Map files

Every [map folder](maps/) contains three 8,400 × 5,760 images and a compressed archive of self-contained SVGs. Land sheets come in parchment, shaded relief and ink. The galactic chart comes in starlight, survey and ink. Each archive includes the base sheets, all regional crops and one sheet per entry per style. The caption on a journey sheet gives the ordered stops.

For a single image, the reader's export button is the simplest option. Extracting an entire archive can take several gigabytes because each SVG carries its own background. To list sheets and extract only Corban's parchment map from *Malice* with GNU tar and Zstandard, run

```sh
tar --zstd -tf maps/banished/sheets.tar.zst
mkdir -p .scratch/example
tar --zstd -xf maps/banished/sheets.tar.zst -C .scratch/example \
  banished/parchment/01-malice/individuals/corban.svg
```

## Development

Run these commands at the repository root. Node.js 26 was used for the build. The JavaScript has no package dependencies. The reader uses browser-native SVG. It requires no server.

```sh
node tools/check.js
node tools/build.js
```

The checker validates coordinates, framed stops, routes, names, rosters, source indices, URL syntax and sample renders. It does not check the truth of each source. To run the offline browser tests, render backgrounds or verify archives, use Python with Playwright, Pillow, NumPy and SciPy, plus Chromium. The scripts detect the chromium executable on PATH and otherwise use Playwright's installation.

```sh
python3 -m venv .scratch/venv
. .scratch/venv/bin/activate
python -m pip install playwright pillow numpy scipy
# Only needed without a system Chromium
python -m playwright install chromium
python tools/smoke.py
python tools/verify.py
```

The browser test exercises each series, volume, comparison and member controls, downloads, keyboard input, search and a mobile viewport. Verification streams the compressed archives through Zstandard and compares every SVG against a fresh render using SHA-256. Pass map IDs to verify only those sets. To rebuild an individual set, use

```sh
# Regenerate terrain after changing rivers or ridges. Skip for a star chart.
python tools/relief.py data/urth/land.json assets/urth.jpg
node tools/build.js
# Packaging uses Bash, GNU tar and zstd. It stages one world at a time in .scratch.
PYTHON=python tools/package.sh urth
python tools/verify.py urth
```

### Adding a world

1. Add a map ID to [data/collection.json](data/collection.json). Map sets sharing a title appear under one library card. Give each sequence a distinct series name. The ordered volume keys match exact JSON names or prefixes with zero-padded numeric suffixes.
2. Create a matching data directory. All geography uses a 1,400 × 960 grid with the origin in the upper left. In **places.json**, settlements use horizontal and vertical coordinates, label offsets and an optional major-site flag. Estimated stops use coordinate pairs. Titles include angle, size and optional feature type. Each region is a left, top, width and height rectangle.
3. Describe the terrain in **land.json**, and the projection, sources, uncertainty and decorative elements in **geography.json**. Use the existing [Urth](data/urth/) and [galaxy](data/sun-eater/) folders as examples. Optional **passages.json** entries add bends between anchors. Use directed passages for different return paths or names for traveler-specific exceptions. Bends never count as visits.
4. Each book file contains a title, optional series, source URL array, coverage limits and routes. Each route has a name, ordered stops, note and zero-based source indices in `refs`. Add `members` for a group, including an empty array for an unnamed collective. Use `time` for supported chronology. Split disconnected episodes when joining them would imply a false journey. Stable traveler names allow cross-book navigation.
5. Build the terrain if applicable, run the checker, rebuild the reader and package the new map ID. Inspect routes at several zoom levels, particularly around shared locations. Update the collection counts and browser tests when adding a library card.
