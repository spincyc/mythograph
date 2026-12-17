// node tools/generators/library-trilogy.js [data/library-trilogy[-timeline|-kin|-witnesses|-missing-pages]]
const fs = require("node:fs");
const path = require("node:path");
const { group, line, shape, box, arc, arrow, ring, rough, ribbon, smooth, times, hachures, strata } = require("../kit/shapes");
const { panel } = require("../kit/map");
const { shelf } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const plates = require("../../data/plates/series.json");

const companion = "library-trilogy";
const titles = ["The Book That Wouldn’t Burn", "The Book That Broke the World", "The Book That Held Her Heart"];
const urls = id => plates["the-book-that-" + id].sources.map(s => s[1]);
const [well, , wall] = urls("wouldnt-burn");
const [, , argument] = urls("broke-the-world");
const [shop] = urls("held-her-heart");
const dig = "https://www.everand.com/book/768302744/The-Book-That-Broke-the-World";
// Page numbers are those of these indexed Ace editions. Lawrence’s own
// “The Story So Far” sections bridge the two volume breaks.
const firstBook = "https://books.google.com/books?id=wXF6EAAAQBAJ";
const secondBook = "https://books.google.com/books?id=alfKEAAAQBAJ";
const thirdBook = "https://books.google.com/books?id=R-USEQAAQBAJ";
const afterFire = "https://samples.overdrive.com/?crid=5a87010f-4248-4f1a-8929-1f0a1519cf6a&.epub-sample.overdrive.com";
const afterBlood = "https://samples.overdrive.com/?crid=e6bf529f-d316-43ff-85d9-7ac14c9d66dc&.epub-sample.overdrive.com";

const unique = rows => [...new Set(rows)];
function edition(byBook, limits) {
  // Routes cite their own volume. The shared drawing cites the combined bibliography.
  const sources = unique(byBook.flat());
  const cite = (urls, locator, note) => ({
    locator, refs: urls.map(url => {
      const ref = sources.indexOf(url);
      if (ref < 0) throw Error(url);
      return ref;
    }), note,
  });
  function view(suffix, name, note, geography, routes = [[], [], []]) {
    const books = titles.map((title, i) => ({ title, sources: byBook[i], limits: limits[i], routes: routes[i] }));
    return { id: companion + suffix, companion, title: "The Library Trilogy", category: "Fantasy",
      author: "Mark Lawrence", preview: [0, 0, 1400, 960], name, note, geography, sources, books };
  }
  return { view, cite, sources, byBook };
}

const wood = "#78442d", page = "#e8d59f", teal = "#266864", red = "#a1392d";
const plank = (x, y, w, h) => shape(box(x, y, w, h), "roof", wood);
const add = ([x, y], dx, dy) => [x + dx, y + dy];
function dots(a, b, step = 13) {
  const count = Math.floor(Math.hypot(a[0] - b[0], a[1] - b[1]) / step);
  return times(count, i => shape(ring(...a.map((v, j) => v + (b[j] - v) * i / count), 2.8, 2.8, 7), "metal", teal));
}
const book = ([x, y]) => group(
  shape([[x - 26, y - 18], [x, y - 13], [x + 26, y - 18], [x + 26, y + 14], [x, y + 19], [x - 26, y + 14]], "roof", red),
  [-1, 1].map(s => shape([[x, y - 13], [x + s * 22, y - 22], [x + s * 22, y + 8], [x, y + 16]], "interior", page)),
);
const ripples = (p, radii) => group(book(p), radii.flatMap(r => [-1, 1].map(s =>
  line(arc(...p, r, r * .83, 90 * s - 33, 90 * s + 33), 2.5, "wall"))));

// Paper under the two plans. Leave the middle section open to the
// distant mountains behind the dig. The three drawings have no common scale.
function frame([x, y, w, h], paper) {
  const l = x + 19, r = x + w - 19, t = y + (y ? 12 : 19), b = y + h - (y + h === 960 ? 19 : 12);
  const corners = [[l, t], [r, t], [r, b], [l, b]];
  return group(
    paper && shape(corners, "interior", paper),
    line([...corners, corners[0]], 2),
    corners.map(([a, b]) => shape(ring(a, b, 6, 6, 4), "metal", "#cb9a4b")),
  );
}

// A mile and half a mile on the same baseline. The hundred yards of
// sight are enlarged perpendicular to it so the desks remain visible.
function chamber({ walk, north, mouth, mechanism }) {
  const y = walk[1], [x, top] = mechanism;
  return group(
    shape(box(42, y - 13, 647, 168), "interior", "#e5d19c"),
    shape(box(x - 79, top - 38, 158, 119), "interior", "#ebddbd"),
    shape(box(x - 18, top + 81, 36, y - top - 93), "interior", "#ebddbd"),
    plank(42, y - 13, north[0] - 62, 13), plank(north[0] + 20, y - 13, x - north[0] - 38, 13),
    plank(x + 18, y - 13, 671 - x, 13),
    [-1, 1].map(s => group(
      plank(north[0] + s * 20 - 4, y - 63, 8, 50),
      plank(x + s * 18 - 4, top + 81, 8, y - top - 94),
      times(6, i => shape(box(x + s * (27 + i % 2 * 32) - 10, top + 18 + Math.floor(i / 2) * 21, 20, 11), "masonry", "#c1965b")),
    )),
    shape(box(north[0] - 20, y - 65, 40, 7), "metal", teal),
    shape(rough(box(x - 24, top - 15, 48, 28), { amp: 4, seed: 6 }), "metal", "#726e66"),
    dots(mouth, [x, top + 17], 12),
    shape(arrow([[walk[0], y + 42], [mouth[0], y + 42]], { tail: 6, neck: 7, head: 20, length: 20 }), "roof", red),
    [walk, north, mouth].map(([x]) => line([[x, y + 29], [x, y + 55]], 2)),
    times(8, i => group(plank(58 + i * 80, y + 94, 66, 22),
      times(6, k => line([[66 + i * 80 + 9 * k, y + 97], [66 + i * 80 + 9 * k, y + 113]], 1.3, "guide")))),
  );
}

function excavation({ rise, tunnel, junction, breach }) {
  const top = rough([[39, 614], [127, 602], [185, 606], [248, 591], rise,
    tunnel, [520, 585], [568, 608], [643, 614], [688, 606]], { amp: 6, closed: false });
  const seam = [tunnel, [397, 654], [368, 704], junction, [419, 801], breach];
  const [x, y] = breach;
  return group(
    shape(rough([[39, 598], [92, 571], [111, 579], [131, 558], [169, 584], [203, 575], [242, 592],
      [250, 608], [39, 621]], { amp: 5 }), "interior", "#bcaa8c", "diagonal"),
    // The white salt margin belongs to the lake at the east horizon.
    shape([[495, 582], [548, 565], [632, 569], [688, 559], [688, 626], [530, 624]], "interior", "#fff4db"),
    shape([[521, 581], [568, 572], [638, 576], [688, 568], [688, 622], [548, 620]], "water", "#68a7b5"),
    shape([...top, [688, 916], [39, 916]], "foundation", "#be976d", "diagonal"),
    strata(top, 916, [52, 111, 183, 239], { tints: ["#d6b583", "#c59c6d", "#b69068", "#cca778"] }),
    hachures(top, { gap: 10, length: 22, weight: 1.2 }),
    shape(box(x, y - 76, 671 - x, 115), "cutaway", "#f0e1b5"),
    [[250, 714], [200, 753], [190, 825]].map(p => shape(ribbon([junction, p], 28, 16), "scaffold", "#87603e")),
    shape(ribbon(seam, 45, 43), "interior", "#f1e3b6"),
    shape(ring(...junction, 40), "interior", "#f1e3b6"),
    shape(arrow(smooth(seam.slice(0, -1).concat([add(breach, -10, 0)]), 20),
      { tail: 5, neck: 6, head: 16, length: 16 }), "metal", teal),
    // The route stops at the broken wall. Only the lamplight reaches the cases.
    shape([[x - 8, y], [x + 148, y - 72], [x + 148, y + 32]], "interior", "#ffe2a0"),
    [-1, 1].map(s => shape(rough([[x - 7, y + 41 * s], [x - 2, y + 12 * s], [x + 8, y + 39 * s]],
      { amp: 3, seed: 8 + s }), "foundation", "#946234")),
    shape(ring(x - 7, y, 7), "metal", "#ffce54"),
    times(3, i => shelf(x + 38 + i * 46, y + 26, { scale: 2.5, w: 16, h: 33 - i, seed: 9 + i })),
    line([rise, tunnel], 3, "deck"),
  );
}

function hoffman({ fall, counter, anne, glass, yute, side, door, street }) {
  const wall = 771, front = door[1], end = 1351;
  // Books face out on both sides of each turn, with space at the elbow.
  const bindings = ["#b07b48", teal, "#daae65", red, "#90734d"];
  const shelf = points => group(
    points.slice(1).map(([x, y], i) => {
      const [x0, y0] = points[i], length = Math.hypot(x - x0, y - y0);
      const u = (x - x0) / length, v = (y - y0) / length;
      const at = (a, b) => [x0 + a * u - b * v, y0 + a * v + b * u];
      const block = (a, b, c, d) => [at(a, c), at(b, c), at(b, d), at(a, d)];
      const boards = shape(block(i ? 14 : 0, length + (i < points.length - 2 ? 14 : 0), -14, 14), "roof", "#93572d");
      return group(boards, times(Math.floor((length - 26) / 13), j => {
        const start = 15 + j * 13, side = j % 2 ? 1 : -1;
        return shape(block(start, start + 10, 2 * side, 12 * side), "masonry", bindings[(i + j) % bindings.length]);
      }));
    }), line(points, 4, "deck"));
  // Sketch one possible arrangement. The break in the back wall leads
  // only to the repair shop. Neither stranger gets an arrival vector.
  const windows = times(4, i => {
    const x = wall + 9 + 113 * i;
    return group(shape(box(x, front - 5, 113, 10), "glass", "#72a9ae"), plank(x - 6, front - 11, 12, 22),
      times(3, j => line([[x + 12 + j * 29, front + 17], [x + 4 + j * 29, front + 30]], 1.6, "canal")));
  });
  return group(
    shape(box(wall, 141, end - wall, front - 141), "interior", "#f4e5bf"),
    plank(wall, 136, 321, 13), plank(1164, 136, 187, 13), plank(wall, 136, 10, front - 136),
    plank(end - 10, 136, 10, front - 136), plank(1232, front - 9, 12, 19), plank(1321, front - 8, 30, 16),
    line([[1091, 141], [1143, 94]], 4, "rail"), line(arc(1091, 141, 73, 73, -40, 0), 1.5, "rail"),
    shape(box(794, 160, 533, 274), "foundation", "#cfb38c", "cross"),
    [
      [[819, 188], [963, 188], [963, 311], [881, 311]],
      [[819, 249], [819, 380], [975, 380]],
      [[1039, 185], [1039, 340], [1120, 340], [1120, 270]],
      [[1120, 199], [1289, 199], [1289, 278]],
      [[1201, 267], [1201, 366], [1300, 366]],
      [[861, 446], [1007, 446], [1007, 526]],
      [[1222, 423], [1091, 423], [1091, 493]],
    ].map(shelf),
    ripples(fall, [34, 42, 50]), ripples(counter, [36, 46, 56]),
    plank(812, 582, 124, 22), plank(914, 579, 22, 109),
    line([[811, 589], [811, 554]], 5),
    windows,
    // A ray meets the glass. The drawing ends at Yute, behind Anne.
    dots(anne, glass), dots(glass, yute),
    shape(ring(...anne, 12), "roof", teal), shape(ring(...yute, 12), "roof", teal),
    shape(ring(...glass, 9), "glass", page),
    shape(arrow(smooth([side, [1286, 675], door, street], 24), { tail: 9, neck: 14, head: 32, length: 30 }), "roof", red),
  );
}

function land() {
  const { view, byBook } = edition([[wall, firstBook, well, afterFire], [dig, secondBook, argument, afterBlood], [shop, thirdBook]], [
    "The lengths on the wall follow Evar’s estimates. The reading room and its corridor are enlarged. The north door fixes the direction of the wall sketch. Each row at right is a sequence of episodes, with time and intervening ground omitted.",
    "Chapter 1 gives the east and west views from the rise. The section compresses the descent and leaves the tunnel bearings open. The first book comes from a different day. The earlier city is spelled Krath in Celcha’s account.",
    "The rear door, four windows and bends in the shelving belong to the shop. Their spacing, the counter position and the sightline angles are schematic. The first impact has no exact location. The final row moves from the guide’s instructions into Livira’s reading.",
  ]);
  const divide = 636, split = 364, base = 631;
  const room = panel(0, 0, divide, split), site = panel(0, split, divide, base), store = panel(0, base, divide, 960);
  const original = {
    walk: [115, 241], north: [435, 241], mouth: [595, 241], mechanism: [595, 102],
    rise: [325, 567], tunnel: [424, 582], junction: [342, 746], breach: [513, 803],
    fall: [890, 250], counter: [855, 657], anne: [1053, 621], glass: [1076, 775], yute: [1183, 531],
    side: [1261, 544], door: [1284, 775], street: [1284, 886],
  };
  const { walk, north, mouth, rise, tunnel, junction, breach, counter, anne, side, door, street } = original;
  const stop = (at, dx, dy) => ({ at, offset: [dx, dy], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Wall": stop(walk, 0, 22), "North door": stop(north, 27, -38), "Second opening": stop(mouth, -12, 22),
      "Rise": stop(rise, 0, -29), "Tunnel mouth": stop(tunnel, 23, -65),
      "Chamber 79": stop(junction, -58, -74), "Breach": stop(breach, 0, 83),
      "Counter": stop(counter, 14, -94), "Shop floor": stop(anne, 22, -73), "Far side": stop(side, 2, -43),
      "Street door": stop(door, -23, -50), "Street": stop(street, -66, -3),
    },
    titles: {
      "Mechanism": [594, 47, 0, 18, "plain"],
      "One mile": [266, 322, 0, 22, "warning"], "Half a mile": [516, 322, 0, 21, "warning"],
      "I · Only Evar’s gaze goes farther": [358, 387, 0, 23, "plain"],
      "II · Arthran": [345, 488, 0, 28, "region"], "Mountains · West": [144, 498, 0, 21, "plain"],
      "Salt lake · East": [605, 546, 0, 21, "sea"], "Ten years later": [168, 644, 0, 25, "warning"],
      "The buried books": [581, 690, 0, 21, "plain"], "Rightmost tunnel": [373, 852, 0, 20, "plain"],
      "III · Hoffman’s Books": [931, 100, 0, 25, "region"],
      "Workshop": [1242, 115, 0, 20, "plain"], "1 · Unseen": [887, 408, 0, 19, "warning"],
      "2 · Anne’s book": [870, 739, 0, 19, "warning"], "Yute": [1166, 494, 0, 21, "plain"],
      "Anne": [1006, 662, 0, 22, "plain"], "Reflection": [1104, 841, 0, 23, "sea"],
      "Schmidt leaves": [875, 893, 0, 24, "warning"],
    },
    regions: { "The chamber": room, Arthran: site, "Hoffman’s Books": store },
  };
  const passages = [
    { from: "Wall", to: "North door", via: [[250, 241]] },
    { from: "North door", to: "Second opening", via: [[490, 241]] },
    { from: "Rise", to: "Tunnel mouth", via: [[371, 578]] },
    { from: "Tunnel mouth", to: "Chamber 79", via: [[397, 654], [368, 704]] },
    { from: "Chamber 79", to: "Breach", via: [[419, 801]] },
    { from: "Counter", to: "Shop floor", via: [[798, 625], [795, 547], [843, 513], [949, 552]] },
    { from: "Far side", to: "Street door", via: [[1286, 675]] },
    { from: "Street door", to: "Street", via: [[1284, 840]] },
  ];
  const more = (label, hash) => ({ label, hash: "#" + companion + hash });
  const visit = (id, place, label, locator, note, ...links) =>
    ({ id, place, label, locator, note, refs: [0], ...(links.length && { links }) });
  const trail = (name, note, visits) => ({ name, major: true, note, refs: [0], visits, stops: visits.map(v => v.place) });
  const routes = [
    [trail("Evar", "On the walk back toward the pool, Evar looks down a corridor. He can see the Mechanism from the wall.", [
      visit("evar/wall", "Wall", "A familiar walk", "Return to the pool · along the wall",
        "Evar follows the wall for a mile before the first opening. The arrow measures his progress along it."),
      visit("evar/north", "North door", "The first opening", "Wall walk · short corridor",
        "He passes the corridor to the north door. Another half mile brings him to a second opening."),
      visit("evar/look", "Second opening", "A hundred yards", "Northeast reading room · across the desks",
        "The dots follow his gaze down a hundred yards of corridor and across the desks. The Mechanism can take one reader and one book. Livira faces a different problem at the Exchange.",
        more("Livira’s return", "-witnesses?item=learn")),
    ])],
    [trail("Celcha and Hellet", "Chapter 1 returns to Arthran ten years after the punishment. Follow the siblings to the wall that Hellet breaks.", [
      visit("celcha/rise", "Rise", "Two horizons", "Chapter 1 · the line crests the rise",
        "From here Celcha sees the mountains to the west and a lake edged with salt to the east. The earlier book came out of dried mud.",
        more("The first book", "-witnesses?item=handoff")),
      visit("celcha/tools", "Tunnel mouth", "At the hoppers", "Chapter 1 · tools at the entrance",
        "Celcha takes a shovel and a pick. Her brother takes only a pick."),
      visit("celcha/split", "Chamber 79", "The party divides", "Chapter 1 · the junction",
        "The overseer stays at the junction. Hellet leads Celcha and three others into the rightmost tunnel."),
      visit("celcha/breach", "Breach", "Lamp at the gap", "Chapter 1 · the change in sound",
        "Hellet breaks through. Celcha brings the light up to the gap and sees whole rows of books as the dust clears. No one here has to pass through the opening to see them.",
        more("The two finds", "-timeline?event=breach")),
    ])],
    [trail("Anne", "Anne drops her book. Another noise brings her out from behind the counter before the bell sounds.", [
      visit("anne/books", "Counter", "Two impacts", "Chapter 1 · shortly after noon",
        "The sound among the shelves comes first. The second book falls from Anne’s hands. She has counted the customers in and out, yet the first disturbance defies her count."),
      visit("anne/turn", "Shop floor", "Facing the window", "Chapter 1 · the divider and the reflection",
        "Anne lifts the divider and comes out. After Schmidt threatens her she sees a tall man emerge, then catches a reflection in the glass. Yute stands behind her.",
        more("Whom Anne sees", "-witnesses?item=glass")),
    ]), trail("Schmidt", "Kerrol takes the officer by the arm. Only Schmidt goes out into the rain at this point.", [
      visit("schmidt/side", "Far side", "Held by the arm", "Chapter 1 · the tall stranger",
        "The man later named as Kerrol draws the policeman away from Anne. She cannot make out what he says."),
      visit("schmidt/door", "Street door", "Back to the bell", "Chapter 2 · opening lines",
        "Kerrol steers Schmidt back to the street door. This exit tells us nothing about either visitor’s arrival."),
      visit("schmidt/rain", "Street", "Into the rain", "Chapter 2 · Anne closes the door",
        "Schmidt steps out. Anne shuts the door and tells the two strangers that she missed their arrival. Yute supplies their names.",
        more("The introductions", "-timeline?event=names")),
    ])],
  ];
  // One profile and two plans share the left margin. All anchors, labels,
  // route bends and floor outlines use the same projection within each panel.
  function fit([x, y]) {
    const [a, b] = x > 730 ? [(x - 730) * divide / 670, base + y * (960 - base) / 960]
      : [x * divide / 730, y < 417 ? y * split / 417 : split + (y - 417) * (base - split) / 543];
    return [a, b].map(n => Math.round(n * 10) / 10);
  }
  const anchors = Object.fromEntries(Object.entries(original).map(([k, p]) => [k, fit(p)]));
  const point = p => anchors[Object.keys(original).find(k => original[k] === p)] ?? fit(p);
  const scene = group(chamber(original), excavation(original), hoffman(original));
  for (const part of [...scene.structures, ...scene.lines]) part.points = part.points.map(point);
  for (const row of passages) row.via = row.via.map(point);
  for (const spot of Object.values(places.settlements)) {
    const [x, y] = spot.at;
    spot.at = point(spot.at);
    spot.offset[1] = Math.round(spot.offset[1] * (x > 730 ? .45 : y < 417 ? .85 : .56));
  }
  for (const [k, [x, y, a, size, style]] of Object.entries(places.titles)) {
    places.titles[k] = [...fit([x, y]), a, Math.max(15, Math.round(size * (y < 417 && x < 730 ? .9 : .73))), style];
  }
  const ledger = [];
  function path(v, row, id, name, note, entries) {
    const ink = [red, teal, wood][row];
    const y = [[99, 199, 299], [431, 505, 578], [711, 797, 884]][v][row];
    const steps = entries.map(([key, place, locator, detail, url], i) => {
      const x = 698 + 124 * i;
      const at = [x, y];
      places.settlements[place] = stop(at, 0, 23);
      // A square denotes a place seen in the episode, a high arch an
      // actual crossing into or out of the library or one of its portals.
      const gate = key.startsWith("gate-");
      ledger.push(gate ? group(shape([[x - 9, y + 6], [x - 9, y - 3], [x - 5, y - 10], [x + 5, y - 10],
        [x + 9, y - 3], [x + 9, y + 6]], "roof", ink), shape(box(x - 4, y - 4, 8, 10), "interior", page))
        : shape(box(x - 4, y - 4, 8, 8), "metal", ink));
      if (i) {
        const from = entries[i - 1][1];
        const mid = [x - 62, y - 4];
        passages.push({ from, to: place, via: [mid] });
        ledger.push(shape(arrow([[x - 108, y], mid, [x - 16, y]], { tail: 2, neck: 2, head: 8, length: 10 }), "roof", ink));
      }
      return { id: id + "/" + key, place, label: place, locator, note: detail, refs: unique((url ? [url, [firstBook, secondBook, thirdBook][v]] : [[firstBook, secondBook, thirdBook][v]]).map(source => byBook[v].indexOf(source))) };
    });
    places.titles[name] = [1008, y - (v === 1 ? 17 : 23), 0, v === 1 ? 18 : 20, row === 0 ? "warning" : "plain"];
    routes[v].push({ name, note, visits: steps, stops: steps.map(e => e.place), refs: unique(steps.flatMap(e => e.refs)) });
  }
  path(0, 0, "dust", "Livira · the road to Crath",
    "It takes a raid to send Livira into the city whose existence had barely touched her home. A scrap of paper survives long enough to make her wonder about the marks on it.", [
    ["hut", "Teela’s hut", "Ch. 1 · fight outside the huts", "Aunt Teela hauls Livira out of a fight over a scrap marked with what she says are bean tallies. The next job is fetching water.", well],
    ["well", "Bean rows", "Ch. 1 · pp. 5–7", "The well stands beyond the cultivated strip to keep things attracted by the water away from the huts. As the water level drops it takes more turns of the windlass to draw a bucket.", well],
    ["raid", "The Dust", "Ch. 1 · pp. 10–15", "A collision in the panic separates Livira from Teela. The raiders take the children across ground where even finding a hidden dust-bear takes practice."],
    ["bear", "Bear strike", "Pp. 18, 25–26 · soldiers and dust-bear", "The survivors follow the soldiers. Livira’s cry stops Malar in time to jump away when the earth bursts open in front of him."],
    ["city", "Crath gates", "Ch. 6 · pp. 49–50", "The enormous gates frame a first view of the city. Malar gets the children off the horses and the little ones huddle together among strangers."],
    ["stairs", "Allocation Hall", "Ch. 6 · pp. 52–58", "Malar turns off the main street and marches the children to an intimidating flight of steps. Livira makes for the fifth door despite his silent warning."],
  ]);
  path(0, 1, "search", "The Raven · finding the Exchange",
    "A search with a two-day limit becomes an encounter between strangers who see the same openings differently. The Raven guides Livira towards an opening. Evar reaches the other side through water.", [
    ["order", "The trainees", "Pp. 134–140 · Logaris’s assignment", "Arpix takes the slip naming a book. One of the five will have to leave if they fail. Livira sees the threat as aimed at her."],
    ["ladder", "Shelf tops", "Pp. 151–159 · the ladder", "Livira crawls out of reach above her companions. Their voices recede. By the time she stops for water she is wondering whether they will finish the task without her."],
    ["stain", "Stained circle", "Pp. 165–169 · the bird and the scrap", "A peck at her hip and the hope of finding the book her scrap came from persuade Livira to follow the bird back to the clearing."],
    ["gate-first", "Fallen woman", "Ch. 22 · pp. 182–186", "A weary bird reaches a fallen woman. The woman’s fingers stretch towards an upright circle of light against the shelving. Livira examines the hand."],
    ["wood", "Exchange", "Ch. 23 · pp. 188–192", "Evar pulls a stranger out of what he sees as a black pool. The woodland where they meet gives them a shared experience before they have agreed on names for its features."],
    ["gate-white", "White door", "Ch. 24 · pp. 194–198", "Back with the injured woman, Livira hears the name of the place she visited. When she holds the Raven to a white door it fades slowly around the bird."],
  ]);
  path(0, 2, "return", "The crossing · Livira and Evar",
    "Read the two ends together. Livira learns to make an opening, then uses that knowledge to get others out. The final two stops follow Evar home as the skeer close in.", [
    ["quarters", "Yamala’s rooms", "Pp. 350–353, 363–371 · the book and the office", "After years of failed approaches Livira goes to the head librarian’s quarters. The line she reads out to Arpix finally supplies a shape and a material for opening a way to the wood."],
    ["blood", "Chamber 7", "Pp. 375, 389 · remembered accident", "The assistant is gone. A shimmering patch remains where her head had lain. Livira takes a brush to the mixture of crimson and silver."],
    ["gate-brush", "Drawn circle", "Ch. 46 · p. 390", "Arpix would make the ring small enough to fit between his arms. Livira has just enough on the brush. She reaches a pool in the Exchange and is alarmed that he has failed to follow."],
    ["fire", "Burning aisles", "Pp. 545, 551–553 · Carlotte’s escape", "In an assistant’s body Livira walks among the flames, then makes a circle and cautions Carlotte. Lawrence records that the girl escaped through the new pool.", afterFire],
    ["gate-pool", "Home pool", "Ch. 70 · pp. 554–555", "Evar bursts back into the physical world and has to cope with traction and speed. He arrives too late to rescue the person who had raised him."],
    ["gate-flight", "Open door", "Ch. 70 · pp. 557–559 and II · The Story So Far", "A creature in the opening prevents the door from closing. After two hundred years of confinement Kerrol and Clovis lead Evar out. Livira and Malar follow as ghosts.", afterFire],
  ]);
  path(1, 0, "sellna", "Sellna’s party · a library in the mountain",
    "The dig hands over more than books. The siblings travel with the loads they helped organise. In Celcha’s account the city beneath the mountain is called Krath.", [
    ["yard", "Loading hall", "Pp. 15–18, 26–27 · Carstar and the librarian", "Hellet shows how to preserve the order of the shelves in stacks on the ground. Sellna singles out the siblings before the final departure."],
    ["plain", "Plain", "Pp. 28–29 · descent from Arthran", "The siblings march at the rear of the column. Wheels and hooves throw dust over them. Celcha carries little figures entrusted to her by people who expect never to leave."],
    ["walls", "Krath gates", "Pp. 29–30 · line below the mountain", "At first the supposed wall looks impossibly small against the mountain. By the time Celcha reaches the gates she must crane her neck to see its upper edge."],
    ["street", "Lamp street", "Pp. 31–32 · the ascent", "The main road climbs between the mountain’s arms. A sudden flare at the top of a roadside pole startles Celcha. Hellet explains the same gas provides heat for houses."],
    ["gate-platform", "Stone platform", "Pp. 33–34 · the entrance", "Human and canith librarians look on as books come off the wagons. An assistant stops Hellet and greets him by name before allowing him to continue."],
    ["room", "Ganar room", "Pp. 37–39 · Sellna’s explanation", "The room inside the mountain still smells of the previous occupants. The new arrivals are useful because there are doors only they can open."],
  ]);
  path(1, 1, "clovis", "Clovis · the way out",
    "Clovis wants to keep to a straight line. Shelves and rubble put an end to that plan, and a light on high ground changes the siblings’ course again.", [
    ["wall", "Outer wall", "Opening dispute · Clovis’s proposal", "Evar doubts that even a lifetime would suffice in some directions. Clovis trusts that walking straight will bring them to an edge.", argument],
    ["aisle", "Broken ladder", "Opening dispute · armour and damaged wheels", "The shelves force the three away from the wall into an aisle. Clovis reads the signs of recent passage as evidence of skeer.", argument],
    ["bowl", "Shelf basin", "P. 25 · view from the ladder", "The shelf tops dip around a giant metal figure. Its smaller counterparts belong to Evar’s memory of an earlier crossing into poisonous air.", argument],
    ["rocks", "Blocked tunnel", "P. 73 · digging out", "Rubble fills spaces even between the enormous slabs blocking the entrance. As the siblings work they have no guarantee the gap will stay wide enough to pass."],
    ["light", "Plateau edge", "P. 87 · the distant light", "Clovis spots light above them. She and Evar turn towards it without discussion, helping Kerrol over the steep ledges. Behind them the skeer are gaining."],
    ["camp", "Human camp", "Pp. 118–122 · the protected perimeter", "Within a boundary roughly a quarter mile across, the party can get out of reach of the insectoids. The camp makes use of masonry in the buried settlement at Arthran."],
  ]);
  path(1, 2, "gas", "Celcha · the price of sleep",
    "The glow of Krath’s gas lamps returns in a far more dangerous form below the streets. The last two stops trace what becomes of Celcha’s grievance long after the gas has cleared.", [
    ["hatch", "Ancient hatch", "Pp. 154–157 · gas from the buried city", "Hellet attributes the tunnel to the builders of a vanished city. He expects the substance they carry to transform the gas that now supplies Krath."],
    ["crawl", "Narrow pipe", "Pp. 157–164 · the flasks", "Celcha must get on her knees to advance. Where the passage pinches shut against her body she brings out a flask, imagining an equal peace after the city falls asleep."],
    ["fog", "Gorge", "Pp. 166–167 · outside the tunnel", "Celcha finds Hellet asleep beside the narrow track above the gorge. She wakes him and directs his attention to the fog."],
    ["dead", "Library passage", "Pp. 191–194 · the return of the gas", "Gas has backed up towards the library. The people she approaches lie stiff. Finding a corpse among the ganar destroys her expectation that her own people would be immune."],
    ["giant", "Side chamber", "Pp. 347–354 and III · The Story So Far", "The mechanical ganar made by Celcha breaks through the protection her brother has been maintaining. The blood of Hellet’s assistant body spreads across the floor.", afterBlood],
    ["gate-three", "Three pools", "Pp. 355–358 · the division", "Yolanda goes through one opening and Yute stands by another. Mayland prevents Livira from following Evar. In a different encounter Celcha sees a familiar scarred hand extended to her."],
  ]);
  path(2, 0, "night", "Anne · from the street to the playground",
    "First follow the threats into the neighbourhood. At the last stop the visitors return after a lapse of years for Anne. Their experience of the interval differs from hers.", [
    ["lamps", "High street", "Pp. 84–85 · after tea", "Yute wants to see the library though Anne expects it to be shut. Beyond the door, gas lamps illuminate separate patches of the dark street."],
    ["alley", "Factory alley", "P. 89 · beside the furniture factory", "Anne draws back as a column of brownshirts passes. The cover the alley offers her does nothing for the families whose homes she can see."],
    ["lorry", "The lorry", "Pp. 91–92 · Anne’s impulse", "Anne imagines running forward and pulling her grandfather out. Kerrol makes her confront the consequences. The lorry marks the object of her attention, not a boarding."],
    ["library", "Dark library", "Ch. 20 · p. 138", "On a night of breaking glass Anne looks up at the building with both strangers beside her. The summons they were trying to understand has brought them here."],
    ["statues", "Two statues", "Ch. 20 · pp. 140–143", "Among the shelves Yute identifies the rival brothers in the stone figures. He sets the right to preserve a book against the danger of keeping its poison alive."],
    ["bench", "Playground", "Pp. 337–342 · return to Anne", "Kerrol, Yute and Mayland find an older Anne. On a bench she tells them about the camps. The empty playground fills and empties while she speaks."],
  ]);
  path(2, 1, "centre", "Livira · the way to the centre",
    "A group arrives close to the place most of them have known. Follow Livira through breaks in time until the library’s last guide can take her no farther and Yute opens the final passage.", [
    ["gate-land", "Dust landing", "Ch. 3 · pp. 18–20", "A series of landscapes flashes by before the fall ends beside Yolanda. She had tried to pick a place and suspects the larger party has determined the destination."],
    ["hut", "Mother’s hut", "Ch. 3 · pp. 21–23", "The circular hut has a smoke hole within a tall person’s reach. Inside is the woman Livira last saw when she was six. Place alone cannot account for this arrival."],
    ["gate-mist", "Fogbound wall", "P. 179 · Carlotte in the fog", "Beyond another opening Livira turns to see Carlotte. The portal still shines on a wall of stone blocks. Its light illuminates the mist immediately around them."],
    ["sewer", "Sewer", "Ch. 40 · p. 303", "The Saviour addresses the company in a slow flow of waste as the rear of his force hurries out of a blood fissure. The opening again serves a whole group."],
    ["court", "Throne room", "Chs. 44, 47–48 · pp. 324, 344–347", "The cage holding Yute and Kerrol lies near the throne. As masonry fails, Livira recognises the labyrinth in Chamber Two through an opening and returns to its stain."],
    ["gate-end", "The centre", "Chs. 48–49 · pp. 348–356", "Wentworth tears through the opposition. Yute’s last portal brings the travellers to Celcha in a single step. Behind them Livira can no longer see a way back."],
  ]);
  path(2, 2, "tru", "Tru · a guide and a reader",
    "The guidebook directs a visitor through Tru. At the shop door Lawrence lets the proprietor take over the account. The last move takes place in the book she opens.", [
    ["library", "Tru library", "Ch. 50 · p. 361, guide to Tru", "The guide’s account of the forest gives way to the town’s trade in education. Arpix Eventari’s library brings scholars here and supports a cluster of bookshops."],
    ["square", "Lesser market", "Ch. 50 · p. 362, the smaller square", "A visitor looking for the recommended shop should head for the lesser market square. The guide supplies a more durable landmark than the name of a proprietor."],
    ["well", "Covered well", "Ch. 50 · p. 362, the local story", "A wall and a little roof protect the well. Water lies barely a yard below the surface. Its supposed age belongs to local tradition, as does the vanished lake."],
    ["shop", "Livira’s shop", "Ch. 50 · pp. 362–363, the visitor leaves", "The guide describes an enormous elderly cat. Then Livira sees the young writer out, strokes Volente and watches him cross the square."],
    ["table", "Reading table", "Ch. 50 · p. 365, the turning in the aisles", "The tail of a cat under the table gives away the spot. With her feet resting on Wentworth, Livira takes the book with the canith hidden in the design on the cover."],
    ["tower", "Evar’s tower", "Ch. 50 · p. 365, the favourite page", "As she reads, the story moves to the bed she shares with Evar in the tower she built for him. He can travel among stories. The tower is where she finds him."],
  ]);
  Object.assign(places.titles, {
    "I · A way back": [1010, 50, 0, 24, "region"],
    "II · Two ages of Arthran": [1010, 389, 0, 22, "region"],
    "III · The last door": [1010, 657, 0, 22, "region"],
  });
  return {
    ...view("", "What the shelves hide",
      "Compare Evar’s sightline, Celcha’s lamp and the two sounds at Hoffman’s Books. On the right read each row from left to right. Arches mark passages between spaces. The arrows follow episodes across gaps in time and space and change scale at every step.",
      { chart: "land", survey: true, climate: "none", cartouche: [196, 55], panels: { x: [divide] } }, routes),
    scene: group(frame(room, "#f1e2bd"), frame(site), frame(store, "#f3e8cd"), scene, ledger,
      [split, base].map(y => line([[divide + 18, y], [1365, y]], 2, "wall"))),
    land: {
      ridges: [
        [[64, 583], [102, 554], [138, 542], [175, 568], [207, 557], [239, 583]],
        [[50, 594], [82, 583], [96, 570], [118, 569]],
        [[128, 573], [149, 565], [170, 578], [197, 578]],
      ].map(row => row.map(point)),
      hills: [
        [[257, 583], [293, 571], rise, [365, 575], [397, 579]],
        [[202, 586], [232, 571], [268, 580]],
        [[437, 579], [457, 572], [485, 581]],
      ].map(row => row.map(point)),
    },
    anchors, places, passages,
  };
}


function write(sheet) {
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) return;
  const dir = process.argv[2] || path.join("data", sheet.id);
  const { spec, bytes } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    // Keep shared vertices named in the source once writeSheet checks their coordinates.
    const manifest = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...manifest, anchors: sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([k, p]) => [p, k]));
    for (const key of ["places", "passages", "land"]) {
      const values = JSON.stringify(sheet[key], (_, value) => names.get(value) ?? value);
      writeJSON(path.join(dir, manifest[key]), JSON.parse(values));
    }
  }
  console.log(sheet.id, bytes, "bytes");
}

// The horizontal unit is one scene in the telling. A tour asks one
// question of each scene. The answer is in the event, alongside its pages.
function timeline() {
  const { view, cite, sources, byBook } = edition([[well, wall, firstBook, afterFire, argument], [dig, argument, secondBook, afterBlood], [shop, thirdBook]], [
    "Chapter order puts Clovis’s childhood after her life with Evar. The two visits to the Exchange measure different intervals for the travellers. The sequel confirms what became of the ghosts.",
    "The spelling Krath belongs to Celcha’s strand. The ten years measure time between two finds at Arthran. Other intervals, including the years Celcha skips, have no uniform length.",
    "Anne’s long wait and Kerrol’s brief absence end in one conversation. The last change of setting occurs during a reading, with no elapsed time assigned to either world.",
  ]);
  const tracks = [
    ["sign", "First signs", "What changes?", "#88652e"], ["hand", "Possession", "Who takes hold?", "#246356"],
    ["tell", "Testimony", "Who knows?", "#8d3533"], ["pass", "Passage", "Who crosses?", "#584075"],
    ["read", "Reading", "What can a book do?", "#406070"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const segments = [], eras = [], events = [], links = [], ticks = [], routes = [[], [], []];
  function part(id, label, tick, journeys, rows) {
    const v = segments.length, t0 = events.length, t1 = t0 + rows.length;
    const dates = "Volume " + ["I", "II", "III"][v];
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: v < 2 });
    eras.push({ id, label, dates, t0, t1, segment: id });
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: tick, major: true });
    const paths = journeys.map(([name, note]) => ({ name, note, visits: [] }));
    for (const [key, track, name, date, urls, text, tour, question, kind = "milestone", role = "main"] of rows) {
      const readingOrder = events.length + 1, where = dates + " · " + date;
      events.push({ id: key, track, name, date, kind, t: readingOrder - .5, era: id, segment: id, books: [titles[v]],
        major: true, readingOrder, narrativeRole: role, ...cite(urls, where, text) });
      paths[tour].visits.push({ id: id + "/" + key, place: name, label: name, locator: where,
        refs: urls.map(url => byBook[v].indexOf(url)), note: question });
    }
    routes[v] = paths.map(r => ({ ...r, stops: r.visits.map(s => s.place), refs: unique(r.visits.flatMap(s => s.refs)) }));
  }
  part("door", "I · Two crossings", "From a scrap to an open door", [
    ["Livira", "Compare a child’s first attempt to read a scrap of paper with the librarian’s ability to read an instruction and make it work. Keep the discovery of the blood separate from the act of using it."],
    ["Evar and the five", "Read the apparent limits of a familiar room against the time its occupants have lost. Evar’s final return changes his understanding of the two people who brought him up."],
  ], [
    ["scrap", "read", "A torn corner", "Ch. 1 · pp. 4–7", [well], "Livira keeps a triangle of paper she found in the Dust. Aunt Teela calls the marks a way of counting beans. A fight over the scrap sends Livira to the well.", 0,
      "Why does a child guard something she cannot read? Compare the answer Teela offers with the questions Livira still wants to ask."],
    ["raid", "hand", "Teela loses her", "Ch. 1 · pp. 10–15", [firstBook], "The collision in the crowd tears Livira out of her aunt’s grasp. She recovers her bearings among captives and begins working at the rope round her wrists.", 0,
      "Follow the change from a familiar grip to a rope. What can Livira do for the other children while her own hands are tied?"],
    ["warning", "tell", "Malar jumps", "Pp. 18, 25–26", [firstBook], "Livira helps get Katrin moving behind the soldiers. Later her shout interrupts Malar. He throws himself back as a dust-bear erupts in front of him.", 0,
      "Who knows how to read a patch of ground? Compare what Livira notices here with Malar’s confidence on entering the city."],
    ["five", "pass", "Five return", "Pp. 36–38", [firstBook, wall], "Each entered the Mechanism with a book at a different moment. All stumbled back together. The families left outside had no such protection against passing time.", 1,
      "Count the entries and the exits separately. Why does it make sense for five people from different generations to call one another siblings?", "convergence", "recap"],
    ["hall", "sign", "The fifth door", "Ch. 6 · pp. 49–58", [firstBook], "Crath dwarfs Livira’s settlement. Malar takes the surviving children to the steps of the Allocation Hall. Livira heads for the fifth door despite his warning looks.", 0,
      "Which decisions does the city seem to reserve for other people? Watch what Livira does when she has to choose a direction herself."],
    ["mothers", "hand", "An ivory face", "P. 77", [firstBook], "Evar recalls a single face gradually absorbing the children’s different memories of their mothers. The Soldier and the Assistant have become the only constant adults in the household.", 1,
      "Take the children’s recognition seriously even before the identity behind the face is known. Whose memory gives the Assistant her expression?", "revelation", "recap"],
    ["test", "tell", "Two days", "Pp. 134–140", [firstBook], "Logaris gives the trainees a deadline to find a book. If they fail one must leave. More than one trainee can imagine being the intended victim. Livira is certain the test concerns her.", 0,
      "Separate the penalty actually threatened from Livira’s interpretation of it. Does the slip handed to Arpix identify a person for dismissal?"],
    ["raven", "pass", "With the Raven", "Pp. 168–169", [firstBook], "The bird pecks at Livira’s hip. Her hope of seeing the book that lost its corner helps persuade her to follow it to the stained clearing.", 0,
      "Look back to the fight over the scrap. What gives the bird power to draw Livira away from the assigned search?"],
    ["iron", "hand", "Iron ballast", "Ch. 21 · p. 175", [firstBook], "Evar sinks into the pool with scrap metal held against his chest. Part of the weight consists of iron hinges from books. He needs the books here for their physical substance.", 1,
      "Distinguish this use of books from the one-reader rule in the Mechanism. How many different materials can help Evar reach another world?"],
    ["light", "sign", "An upright ring", "Ch. 22 · pp. 185–186", [firstBook], "Light shimmers against the shelves in a circle just taller than Livira can reach. A motionless woman’s fingers point towards it. Livira examines the hand.", 0,
      "What could be learned just by looking? Notice how long it takes to connect the woman’s injury with the shape of the opening.", "discovery"],
    ["meet", "pass", "Hand from a pool", "Ch. 23 · p. 188", [firstBook], "Evar catches a hand in the black water. He ends up on his back on the bank with a stranger in a blue robe beside him. The vertical opening has acquired a different orientation.", 1,
      "Keep the contact between the two people fixed. What happens to the apparent surface of the entrance when the viewpoint changes?", "convergence"],
    ["clovis", "tell", "Clovis as a child", "Pp. 237–240, 269", [firstBook], "Her father and two brothers have fallen. Her mother pulls her to the Mechanism. Evar’s later description of watching his sister explains why the scene can enter his account.", 1,
      "What did the machine save Clovis from? Her answer to that question will matter when Evar asks her to trust two humans.", "revelation", "flashback"],
    ["interval", "sign", "Years or minutes", "P. 280", [firstBook], "For Livira two and a half years have passed. Evar measures his time out of a pool in minutes. The difference comes up as the two try to understand the timing of their meetings.", 1,
      "Which traveller is counting time since a meeting and which is counting time out of the water? Do those two observations define a conversion rate?", "paradox"],
    ["axes", "read", "A risky theory", "Pp. 283–289", [firstBook, argument], "The pair try reading lines of pools as differences of world and time. Evar later remembers poisonous air. Livira had to retreat at once while he could look around as a ghost.", 1,
      "Why can two accounts of the same dangerous visit differ in detail? Consider how much longer a traveller without a breathing body could stay.", "discovery"],
    ["flyleaves", "read", "Scattered pages", "P. 301", [firstBook], "Livira writes about her experiences on the flyleaves of books all over the library. The last line of each page gives a clue to the next volume in the sequence.", 0,
      "How many books would a reader have to open to follow a single story? Compare what Livira has made here with the manuscript Arpix will recognise."],
    ["quarters", "pass", "Yamala’s quarters", "Pp. 350–359", [firstBook], "Livira’s rank gives her the head librarian’s name but no audience. After three fruitless years she reaches the door of Yamala’s quarters in search of a route back to Evar.", 0,
      "Compare this door with the fifth door at the Allocation Hall. What use is knowing the name of the person on the far side?"],
    ["formula", "read", "The instruction", "Ch. 43 · p. 371", [firstBook], "Livira reads aloud to Arpix. A ring drawn with a white being’s blood can open a way to the wood. She remembers seeing a shimmer where an assistant’s head had rested.", 0,
      "Locate the moment a remembered stain becomes useful. Which two properties of the opening can Livira now reproduce?", "revelation"],
    ["alone", "hand", "A closed circle", "Ch. 46 · pp. 389–390", [firstBook], "Arpix suggests a smaller circle in case the blood runs out. Livira completes the ring and steps through it into the Exchange. Arpix’s failure to appear with her alarms her.", 0,
      "Who helped plan the crossing? Who actually arrived? Compare those answers before describing Livira as alone.", "discovery"],
    ["canith", "tell", "An old fear", "Pp. 417–418, 492", [firstBook], "Livira is tempted to tear up what she has written. Knowing Evar is a canith brings back the raid on her village and the feel of the rope on her wrists. She keeps writing.", 0,
      "The Exchange showed one traveller pools and another doors. What else did it change about what they saw? Look for the fingers on the edge of the pages.", "revelation"],
    ["fire", "sign", "Smoke in the aisle", "Ch. 63 · p. 507", [firstBook], "Livira steps through a portal into smoke so thick she can hardly make out the nearest shelves. An opening that gives access can do very little to help her see once through.", 0,
      "Recall the clear sight down the hundred-yard corridor in Evar’s room. What happens to that kind of navigation in a fire?"],
    ["bodies", "hand", "Two new bodies", "Pp. 537–545", [firstBook, afterFire], "In the turmoil among assistants Evar’s two acquaintances take on the bodies familiar to him since childhood. Livira now knows where books are kept and can go among the burning shelves.", 1,
      "Name the two people twice, first by their human names and then by the roles the children knew. When was Evar in a position to join those names?", "revelation"],
    ["car", "pass", "Carlotte’s pool", "Pp. 551–553", [firstBook, afterFire], "Carlotte asks how the Assistant knows her name. A circle fills with light. The next book confirms that Carlotte escaped the fire through the pool just made in Evar’s chamber.", 0,
      "Why is the name more revealing to Carlotte than the face? Think back to the children who could supply a different mother for the very same features."],
    ["late", "tell", "Evar calls her", "Ch. 70 · pp. 554–559", [firstBook, afterFire], "Evar races out of the pool to find the Assistant shattered. He calls her Livira. Kerrol and Clovis lead him out past the skeer while the two ghosts follow unseen.", 1,
      "Evar can name the woman whose body he sees broken. What does he still get wrong about her fate as he leaves the chamber?", "revelation"],
  ]);
  part("dig", "II · The buried books", "Krath, the plateau and the prisoners", [
    ["Celcha and Hellet", "The punishment precedes the discovery in the telling. Follow Celcha from her certainty about what her brother intended to the far more costly mistake she makes about responsibility for the disaster."],
    ["Evar and the ghosts", "Compare the people crossing the library in flesh with the ghosts following them. The parties go separate ways, reunite in danger and divide again when Hellet falls."],
    ["Arpix and the book", "From holes in ancient masonry to a crack following a book, read the escapes alongside the story of the people left in the hands of Oanold’s soldiers."],
  ], [
    ["lashes", "tell", "Ten lashes", "Ch. 1 · sentence", [dig], "Celcha remembers her brother breaking the record for the youngest person to suffer an official punishment. She held the previous record. We hear the sentence before the discovery.", 0,
      "Why is Celcha so well placed to imagine his suffering? Listen for the change from the two children’s ages to the number of blows."],
    ["pages", "sign", "Pages in mud", "Ch. 1 · dig face", [dig], "Celcha prises the pages of a book out of dried mud and holds them where she can see. The older child has been handling the very thing for which the younger was punished.", 0,
      "At the first instant the book becomes readable, whose hands are touching it? What has to happen before Hellet can be caught?", "discovery", "recap"],
    ["snatch", "hand", "Hellet takes it", "Ch. 1 · the corner", [dig], "The book changes hands just before the overseer comes round the corner. Hellet blames the timing. Celcha remembers his fear and suspects he knew the man was coming.", 0,
      "Would admitting that she found the volume clear her brother? Why does Celcha think two punishments would follow instead of one?", "milestone", "recap"],
    ["week", "tell", "A week to heal", "Ch. 1 · barracks", [dig], "Their father closes Hellet’s wounds. Celcha hears him muttering at night. Back in the queue for work she sees his eyes tracking something invisible to her.", 0,
      "Separate what the father can repair from what puzzles Celcha at the end of the week. Who might be listening to the muttering?"],
    ["breach", "pass", "Ten years later", "Ch. 1 · pp. 6–9", [dig], "The siblings take the rightmost tunnel at chamber 79. The sound of Hellet’s pick changes. Celcha holds her lamp to the opening and sees an entire buried collection.", 0,
      "Who discovers this collection? Compare the moment of the breach with the way light reached the pages of the first book.", "discovery"],
    ["shelf", "read", "A plan in stones", "Ch. 2 · pp. 15–18", [secondBook], "Hellet intervenes in the loading operation. His arrangement of stones shows how the positions of the books on their shelves can survive the process of stacking them for transport.", 0,
      "What information would disappear if the books were thrown into heaps? Why does a librarian accept instructions from a slave?"],
    ["belief", "tell", "Clovis objects", "Ch. 3 · pp. 20–23", [argument], "Evar names Livira and Malar. Kerrol credits his sincerity. Clovis’s intervention stops her brothers fighting but leaves the account of their upbringing contested.", 1,
      "Why might someone believe Evar means every word and still doubt his account? Watch Kerrol shift from defending his brother to explaining his own promise."],
    ["krath", "pass", "Krath gates", "Ch. 4 · pp. 27–34", [secondBook], "The mountain makes a city wall look like a small line. The siblings reach Krath with the convoy, climb its lit streets and arrive where the books are being unloaded.", 0,
      "Check the spelling in Celcha’s account before treating this city and Livira’s Crath as one moment in history. What seems familiar to Hellet?"],
    ["access", "sign", "Selective doors", "Ch. 5 · pp. 37–38", [secondBook], "Sellna gives the siblings the former occupants’ room and encourages them to read. Her interest extends to the books behind doors that only the ganar can open.", 0,
      "What has changed about the penalty for picking up a book? What does Sellna stand to gain from the very curiosity that earned Hellet the lash?"],
    ["sight", "hand", "A ghost towed", "Ch. 7 · pp. 52–55", [secondBook], "Evar asks an assistant whether any ghosts are present. Livira waves at it and asks it to tell him. The assistant can drag her away and directs her to bring the book forward.", 1,
      "What does being able to touch a ghost establish about the assistant’s powers? Does that guarantee it will relay a message to Evar?"],
    ["plateau", "pass", "A distant light", "Ch. 12 · p. 87", [secondBook], "Fleeing the skeer, Evar and Clovis turn for light on a plateau. They have to lift Kerrol over the steepest parts. A human camp offers protection in the ruins of Arthran.", 1,
      "What prompts the siblings to abandon the straight course Clovis once favoured? Compare their approach to the plateau with the convoy’s departure.", "convergence"],
    ["camp", "read", "Tunnels reused", "Pp. 118–122", [secondBook], "Arpix explains how the first arrivals survived by salvaging equipment underground. The protected camp uses old masonry. What was an excavation for Celcha now supports refugees.", 2,
      "What can be learned about a former settlement by the things left behind? Set Arpix’s scavenging against Hellet’s care over the order of the books."],
    ["gas", "hand", "A flask in hand", "Chs. 19–20 · pp. 156–164", [secondBook], "Celcha crawls along the narrowing tunnel with her precious load. Hellet expects a change in the gas to put Krath to sleep while the enslaved ganar remain awake.", 0,
      "Which assumption about who will stay awake underlies the plan? Compare what Celcha hopes to win with what she actually sees on returning."],
    ["still", "sign", "Blood and foam", "Pp. 191–194", [secondBook], "Gas backs up towards the library. The figures on the ground are stiff. Celcha turns over a ganar and sees blood and dried foam. Their own people have died.", 0,
      "When does the word sleep stop making sense to Celcha? Look for the change from keeping a distance to attempting to rouse someone.", "death"],
    ["chase", "pass", "A cat at the rim", "Pp. 204–206", [secondBook], "A cloud of dust warns of danger. Wentworth leads skeer away over the edge, then reappears. Arpix sees an animal big enough to make a skeer look like a mouse.", 2,
      "What happens to Arpix’s sense of scale? Compare the size he expects a cat to be with the size the danger demands."],
    ["refusal", "read", "She keeps it", "Pp. 222, 240–242", [secondBook], "An assistant holds out a hand for the book. Malar insists Livira will keep it. The pair obtain passage to the library without surrendering the manuscript.", 1,
      "Why would the same assistant that could drag Livira like a kite now let her walk away with the object it requested?"],
    ["child", "tell", "Yute’s daughter", "Pp. 304–313", [secondBook], "Yolanda’s appearance forces the question of whether the lost girl could have returned. She disputes the wisdom of retrieving Livira’s book and identifies the assistant who was Hellet.", 1,
      "Who sent Livira after the book? Compare the urgency of the earlier instruction with Yolanda’s account of the damage the book can cause.", "revelation"],
    ["shot", "hand", "Evar falls", "Rescue · before the pools", [afterBlood], "Evar is shot trying to save Arpix, Salamonda and Neera. Their captivity will outlast the fight. Evar is unconscious when the choice of routes has to be made for him.", 2,
      "Who can still make a decision about the next crossing? Keep the wounded rescuer separate from the three people he tried to reach.", "battle"],
    ["blood", "sign", "Three paths", "Pp. 347–356", [secondBook, afterBlood], "The giant Celcha made kills her brother in his assistant body. His blood opens three portals in the floor of a reading room’s side chamber. The burning machine threatens to explode.", 0,
      "Who made the weapon and who made the means of escape? Consider how little either sibling could control the use to which the openings are put.", "divergence"],
    ["divide", "pass", "Mayland bars her", "Pp. 355–358", [secondBook, afterBlood], "Mayland keeps Livira from following Evar. She goes with Yolanda’s company. Only Kerrol joins Yute. Celcha sees Hellet reaching out, bearing the old scars of enslavement.", 1,
      "Compare the number of policies with the number of groups still in danger. Where are Arpix and the other captives while the three parties divide?", "divergence"],
    ["crack", "read", "The crack follows", "Ch. 46 · pp. 362–363", [secondBook, afterBlood], "Algar moves the book in each direction and sees a fracture in the floor change course with it. The soldiers have prisoners. The one whose robe suggests a librarian interests him.", 2,
      "What has Algar learnt simply by moving the book? Why might he need the help of a person trained to read it?", "discovery"],
  ]);
  part("aisles", "III · The uncounted", "From Hoffman’s Books to Tru", [
    ["Anne and the visitors", "Two people come in without being counted. Anne eventually tells them about those who never came back. Follow the visitors from a private shop to a place where children learn."],
    ["Livira and Evar", "The second opening carries Livira back into family history. Evar survives a wound by means of the library. Follow both through a written world and into the last act of reading."],
    ["Arpix and the inheritors", "Follow the prisoners left out of the three crossings. The last guidebook gives the reader a way to find a library and a bookseller after the fight over the centre."],
  ], [
    ["noise", "sign", "A book falls", "Ch. 1 · after noon", [shop], "Anne thinks the shop is empty. The sound of a book hitting the floor somewhere among the shelves is evidence against the count she has been keeping for her grandfather.", 0,
      "Where would Anne have to stand to see the first book? Mark the blind corners the shop’s privacy gives its customers."],
    ["drops", "hand", "Anne drops hers", "Ch. 1 · the till", [shop], "The first impact startles Anne into dropping her own book a few seconds later. Rain darkens the street and a board rattles over the hole made by a brick.", 0,
      "Which of the two books can be assigned to a reader? Why is the damage to the window already old when this afternoon begins?"],
    ["bell", "pass", "The bell", "Ch. 1 · street door", [shop], "Anne lifts the divider and steps out. The bell rings. Officer Schmidt threatens her shop with the example of a public book burning. Muller belongs to a memory.", 0,
      "Distinguish a noise from the shelves from the bell over the door. Whose entrance can Anne actually confirm?"],
    ["glass", "sign", "The reflection", "Ch. 1 · window", [shop], "A tall stranger draws the officer aside. The glass then reveals the figure standing behind Anne. Her first impression of his clothing changes as she looks.", 0,
      "What does the reflection add to a direct view across the floor? Does the second sighting give a time of entry for either visitor?", "discovery"],
    ["exit", "pass", "Schmidt goes out", "Ch. 2 · the rain", [shop], "The taller stranger steers Schmidt to the front. Only the officer steps out into the rain. Anne shuts the door. Two unexpected customers remain.", 0,
      "Count exits again before the introductions. Which apparent customer has Anne now seen on both sides of the threshold?"],
    ["names", "tell", "Yute and Kerrol", "Ch. 2 · at the counter", [shop], "Yute supplies the two names. Later Herman describes the threat for that night and reports people arriving from Weiden. The town where Anne lives remains unnamed in this account.", 0,
      "What does Yute know about the reason for his visit? Separate his belief that the library sent him from what he can say of its purpose."],
    ["fall", "pass", "Livira falls", "Ch. 3 · pp. 18–20", [shop, thirdBook], "The narrative finally goes inside one of Hellet’s openings. Landscapes flash past Livira before a landing on dusty ground near Yolanda. The others may have influenced their destination.", 1,
      "Which crossing belongs immediately before this fall in Livira’s experience? Count the chapters devoted to Anne between departure and landing.", "jump"],
    ["mother", "tell", "Her mother’s face", "Ch. 3 · pp. 21–23", [thirdBook], "A mud-brick hut gives Livira her bearings. Seeing inside it changes their meaning. Her mother is there, alive, though Livira last saw her as a child of six.", 1,
      "Why can neither distance nor direction alone describe this journey? Consider which person in the room can remember the storm."],
    ["phantom", "read", "A loose story", "Pp. 35–36", [thirdBook], "Algar has the captive ungagged. Arpix opens the manuscript in the middle, recognises pages formerly concealed inside other volumes and comes upon a story titled The Phantom Queen.", 2,
      "What does Arpix know about the separate leaves that Algar could never learn from the crack in the floor?", "discovery"],
    ["friend", "hand", "Carlotte returns", "Pp. 57–60", [thirdBook], "Carlotte seizes Livira by the robe. Her delight at the encounter turns to anger. For Livira the reunion raises again what became of those who escaped the library fire.", 1,
      "Carlotte once asked how an assistant knew her name. What is different about her recognition of the woman she now has hold of?"],
    ["dark", "sign", "The last fall", "Pp. 71–79", [thirdBook], "The last thing Evar can remember is falling, and opening his eyes seems to make no difference. When he confronts Mayland the old grievance of the chamber returns.", 1,
      "What could Mayland have done for the family before Evar found the way out? Why does the memory of confinement surface here?"],
    ["street", "pass", "Past the lorry", "Pp. 85–92", [thirdBook], "Brownshirts pass the furniture factory. Anne sees broken windows at the homes of people she knows through the synagogue and desperately wants to get her grandfather out of a lorry.", 0,
      "Compare the broken shop window with what has happened to the Lucas house. How far beyond one shop does the threat now reach?"],
    ["statues", "read", "The two statues", "Ch. 20 · pp. 138–143", [thirdBook], "Yute uses the figures of Irad and Jaspeth to frame the problem of a dangerous book. One brother would keep it available. The other would burn the library with it.", 0,
      "Why bring Anne into the argument now? Read the image of a burning library again after the threat Schmidt made in the shop."],
    ["hands", "hand", "Joined hands", "Pp. 171, 182", [thirdBook], "Evar takes Starval’s hand and Arpix takes Clovis’s. Arpix emerges from light with no memory of letting go. The group formation cannot guarantee a common arrival.", 2,
      "Who is holding whom at departure? Compare what Arpix can remember with the result Clovis discovers when she opens her eyes.", "divergence"],
    ["mist", "sign", "A child in the mist", "Pp. 194–198", [thirdBook], "Clovis catches the wrist of a human child while the other small figures scatter. Fog hides everything but a glowing portal. She has to orient herself without the hands she was holding.", 2,
      "How has the threat changed since the massacre in Clovis’s childhood? Look for the difference between what her instincts tell her and what she encounters."],
    ["blade", "hand", "Blood as a weapon", "Pp. 260–264", [thirdBook], "Starval’s attack releases the library’s blood from Evar’s wound. Evar forms a weapon in mid-swing. Afterwards he helps his brother up. The wound no longer bleeds.", 1,
      "What has changed in the body that was carried through the first portal? Why does an expert assassin have difficulty anticipating Evar’s reply?", "battle"],
    ["cage", "tell", "An order to kill", "P. 282", [thirdBook], "Arpix sees Yute, Kerrol and the child he knows to be Yute’s daughter together. Oanold summons him and orders him to kill them.", 2,
      "Where has each prisoner been since the three paths opened? The order brings people from more than one of the original parties into the same danger."],
    ["stairs", "pass", "The narrow stair", "Ch. 42 · p. 311", [thirdBook], "Evar has thrown himself into a fight on the stair to win time for Starval. He had no expectation of surviving the attack or even the assurance that Starval could free Oldo.", 1,
      "Compare the expectation of death with the earlier discovery in the mud. How much control over the library’s blood does Evar actually have?"],
    ["inside", "read", "Inside her story", "Ch. 43 · pp. 317–319", [thirdBook], "Livira knows she wrote the story that holds them. She proposes climbing out if there is no door. Evar, caught up in it, entertains the possibility of staying.", 1,
      "What kind of knowledge belongs to an author inside her own invention? Remember Evar’s suggestion when the last book opens.", "paradox"],
    ["returners", "tell", "The bench", "Pp. 337–342", [thirdBook], "Anne recognises the two visitors. Mayland joins them at a playground where she speaks of the camps and the children. Years of her life fit inside what felt like a prompt return to Kerrol.", 0,
      "Why does Kerrol have trouble steadying his voice? Compare how much Anne and the visitors might each expect to have changed.", "convergence"],
    ["last", "pass", "Yute’s last act", "Chs. 48–49 · pp. 348–356", [thirdBook], "Kerrol calls Wentworth and Livira asks for help reaching the centre. After the violent passage past Dalion, Yute opens a portal. It delivers them to Celcha and leaves no visible way back.", 2,
      "Who clears the road and who creates the last passage? Compare their contributions with the way Hellet’s three portals came into being.", "convergence"],
    ["answer", "tell", "A new library?", "Ch. 49 · p. 358", [thirdBook], "Kerrol asks whether something new could be built from the old library’s ruins. Mayland shakes his head. The conversation returns to the reason Yute had been shown Anne’s world.", 0,
      "What has Anne given the parties that neither statue could? Think about what happens when the only person who can tell a story dies."],
    ["tru", "read", "The guide to Tru", "Ch. 50 · pp. 361–362", [thirdBook], "A guide for travellers names Arpix Eventari as keeper of a library that attracts scholars. It directs visitors to a bookshop by the well off the lesser market square.", 2,
      "How much of Arpix’s story can a tourist discover from his appointment? Recall the last time his professional training attracted an interested reader.", "jump", "epilogue"],
    ["heirs", "sign", "Where books gather", "Ch. 50 · p. 363", [thirdBook], "The inheritors of Irad, Jaspeth and Yute have let the magic loose. It gathers wherever books do, entering public and private libraries and collecting in bookshops.", 2,
      "Return to the first question about what qualifies as a library. What becomes possible for a second-hand shop under this settlement?", "revelation", "epilogue"],
    ["tower", "read", "A favourite page", "Ch. 50 · p. 365", [thirdBook], "The ageing Livira finds her chair and Wentworth. She opens the book and the scene passes to her waking beside Evar. He travels among stories and returns to the tower she made for him.", 1,
      "Count the two kinds of waking here. Which part of Livira’s life does the passage call a dream once she has opened the book?", "convergence", "epilogue"],
  ]);
  function link(from, to, kind, label, note, certainty = "canonical") {
    const ends = [from, to].map(id => events.find(e => e.id === id));
    links.push({ from, to, kind, label, shortLabel: label, note, certainty,
      locator: ends.map(e => e.locator).join(" · "), books: unique(ends.flatMap(e => e.books)), refs: unique(ends.flatMap(e => e.refs)) });
  }
  link("iron", "meet", "causal", "Below the surface", "Evar’s weighted dive gives him access to the bank where a hand will emerge from the water.");
  link("formula", "alone", "causal", "How to return", "Knowing both the shape and the material to use allows Livira to turn a remembered patch of blood into a route.");
  link("bodies", "belief", "foreshadow", "Caregivers", "The lives inside the two shells become the subject of Evar’s argument with Clovis. The link follows the disclosure across a volume break.", "inferred");
  link("snatch", "lashes", "causal", "Caught holding it", "The account returns to the instant the book changed hands to explain the punishment already announced.");
  link("breach", "shelf", "causal", "Keeping order", "The scale of the collection makes order matter. Hellet can show the librarian how the buried shelves were arranged.");
  link("gas", "still", "causal", "The returning gas", "Gas returns through the passage to the library. The bodies Celcha finds contradict her expectation of immunity.");
  link("shot", "divide", "causal", "Carried away", "Evar’s wound leaves other people to choose his route and prevents him from intervening when Mayland stops Livira.");
  link("noise", "drops", "causal", "Startled", "The first sound makes Anne drop her own book, producing the second impact.");
  link("blood", "fall", "causal", "Hellet’s blood", "The opening made by Hellet’s blood sends Livira into the fall she experiences after two intervening chapters about Anne.");
  link("crack", "phantom", "causal", "A reader needed", "Algar discovers the crack responds to the book. He wants the captive librarian to help him make use of its power.");
  link("hands", "mist", "divergence", "Parted in transit", "The figures in the mist around Clovis bear no resemblance to the companions who held on at departure.");
  link("returners", "answer", "foreshadow", "Why Anne?", "Anne’s account at the school puts the issue of passing on memory before Mayland. At the centre the brothers return to the purpose of the visit.", "inferred");
  const chronology = {
    basis: "Each step represents a scene in reading order. When a later volume names someone who was present earlier, the scene stays where the reader first saw it. The sources for that scene include the later identification.",
    uncertainty: "Celcha’s ten years between finds and Livira’s two and a half years between meetings are local intervals. Neither gives a ratio between clocks. A glimpse of another person’s childhood does not move the entire cast back to it.",
    travel: "The book and its readers do not always travel together. Follow the crack from the reading room to the prisoner who opens the manuscript. The other three parties have already taken separate paths.",
    refs: sources.map((_, i) => i),
  };
  return view("-timeline", "When the witness knows",
    "Read left to right in the order of the passages. Rows distinguish the first sign, a change of hands, a spoken account, a crossing and an act of reading. Follow the arrow back from Hellet taking the book to the punishment announced before it.",
    { chart: "timeline", archetype: "chronicle", calendar: "Order of passages", cartouche: [310, 37], tracks,
      events, links, chronology, eras, axis: { ticks }, scale: { unit: "passage", xLeft: 155, xRight: 1360, breakGap: 20, segments } }, routes);
}


// Position the two kinds of parentage in different columns. Only a
// named marriage gets a bar. Being co-parents establishes no marriage.
function family() {
  const { view, cite, byBook } = edition([[firstBook, well, wall, afterFire], [dig, argument, secondBook, afterFire, afterBlood], [shop, thirdBook, afterBlood]], [
    "The two columns above Evar follow ghosts into assistants. Clovis’s first family has its own line. The end of chapter 70 is read alongside Lawrence’s account at the front of the sequel.",
    "Yute and Yamala are married. Lawrence identifies Yolanda as Yute’s daughter. The line records that explicit relationship. Sellna’s power over Hellet and Celcha comes from their enslavement.",
    "The three positions in the founding dispute are allegiances. At Hoffman’s the kinship between Anne and her grandfather is clear, but the intervening parent is unspecified.",
  ]);
  const houses = [
    ["family", "The chamber", teal, "Five canith taken from distinct moments share a pair of human caregivers in artificial bodies."],
    ["dust", "The Dust", "#aa5430", "Teela takes responsibility for a child who remembers losing her mother in a storm."],
    ["office", "The librarians", "#474975", "The deputy and the head librarian are married. A missing child returns with a policy opposed to her father’s."],
    ["ganar", "Arthran", "#864226", "A father’s saying survives in his daughter’s mouth. His son returns in a body built for service."],
    ["peers", "Crath", "#316581", "Meelan’s work in the library and Leetar’s service under Algar send the siblings in different directions."],
    ["founders", "The brothers", "#8f3130", "In the account the travellers use, one brother built the library and one would dismantle it."],
    ["hoffman", "Hoffman’s Books", "#594873", "Count four generations from Ruth to Anne. Ownership, management and repairs belong to different people."],
  ].map(([id, name, color, note]) => ({ id, name, color, note }));
  const nodes = [], edges = [];
  const person = (house, id, x, y, name, epithet, urls, where, note, more) => {
    nodes.push({ id, name, epithet, house, at: [x, y], w: 146, h: 56, size: 17, major: true, ...cite(urls, where, note), ...more });
  };
  const tie = (from, to, kind, label, note, more) => edges.push({ from, to, kind, label, pinLabel: true, note, ...more });
  const siblings = [firstBook, afterFire], opening = [argument, afterFire], recap = [secondBook, afterBlood];
  const close = "I · chs. 69–70, pp. 544–554 and II · The Story So Far, pp. x–xii";
  person("dust", "teela", 125, 133, "Aunt Teela", "The scrap of paper", [well, firstBook], "I · ch. 1, the fight and the alarm, pp. 4–10",
    "Teela is the first person Livira asks about the marks on her scrap. She tells the girl they count beans. The answer only prompts more questions. When the settlement comes under attack she takes Livira’s hand.");
  person("dust", "dust-mother", 320, 133, "Livira’s mother", "Lost in a storm", [firstBook, thirdBook], "I · p. 87, account of the Dust and III · ch. 3, pp. 21–23",
    "Livira rejects the suggestion that sabbers killed her parents. A storm took her mother when she was six. At the far end of Hellet’s portal the sight of this woman inside a mud-brick hut takes the adult Livira’s breath away.");
  person("dust", "dust-father", 515, 133, "Livira’s father", "A septic cut", [firstBook], "I · p. 87, Livira corrects an account of her parents’ deaths",
    "Teela’s explanation places the blame on the Dust. Livira distinguishes the danger that took her mother from the infected wound that took her father. The raid belongs to a later chapter in the family’s history.");
  person("family", "livira", 320, 228, "Livira", "The writer", siblings, close,
    "Livira knows books from inside an assistant’s body. Evar sees that same body as a constant in his upbringing. When he learns he has spent his life with the person he was looking for, there is almost no time to act.");
  for (const [p, kind, label, note] of [
    ["teela", "kin", "Aunt", "I · ch. 1. The woman who sends Livira for water also calls her close during the attack. Her precise connection to either parent is left open."],
    ["dust-mother", "parent", "Mother", "III · pp. 21–23. The portal brings Livira to the home of the mother whose face she has missed since childhood."],
    ["dust-father", "parent", "Father", "I · p. 87. Livira corrects a stranger’s account of how the two parents died."],
  ]) tie(p, "livira", kind, label, note);
  person("family", "malar", 610, 228, "Malar", "Soldier of Crath", siblings, "I · pp. 25, 50, 491, 509 and II · The Story So Far, p. x",
    "A warning on the Dust gives Malar time to jump clear. Later he gets the surviving children down from their horses at Crath. By the fire in the library he is wounded himself. His work as a protector outlasts his human body.");
  person("family", "assistant", 320, 325, "The Assistant", "Raises the five", siblings, "I · pp. 77, 544–545 and II · The Story So Far, p. x",
    "Each child gradually fitted a different fading memory of a mother to the same ivory face. The identity under that face explains the extraordinary intimacy of the household without making the children blood relations.", { kind: "artifact" });
  person("family", "soldier", 610, 325, "The Soldier", "Raises the five", [afterFire, argument], "II · The Story So Far, pp. x–xii and Evar’s argument with Clovis",
    "Malar spends roughly two centuries in this body. Evar’s story asks Clovis to accept a human soldier as one of the two people who raised her, despite what human soldiers did to her birth family.", { kind: "artifact" });
  for (const [who, vessel, note] of [
    ["livira", "assistant", "I · pp. 544–545. An assistant’s knowledge comes with the enamel shell. Livira’s survival as a ghost after the shell breaks reveals that they can be separated."],
    ["malar", "soldier", "II · The Story So Far, pp. x–xi. Malar’s name and occupation survive in different ways. The children know the profession long before Evar can supply the name."],
  ]) tie(who, vessel, "possession", "Inhabits", note, { layer: "overlay" });
  tie("assistant", "evar", "foster", "Raises", "I · pp. 36, 77. The Mechanism gives five children back at once. The same assistant comes to stand in for all their mothers.");
  tie("soldier", "evar", "foster", "Raises", "II · The Story So Far, pp. x–xi. The Soldier shares the care of Evar and the other four. The link follows the child who identifies both caregivers.");
  person("family", "clovis-home", 829, 227, "Father & sons", "Lost in the attack", [firstBook, afterBlood], "I · pp. 237–240 and III · The Story So Far, Clovis",
    "Clovis’s father and two brothers lie dead behind her as she flees with her mother. Lawrence later names Oanold and his soldiers. The three lost relatives share this card to keep them distinct from Clovis’s four adoptive brothers.", { kind: "composite" });
  person("family", "clovis-mother", 829, 325, "Clovis’s mother", "The last command", [firstBook], "I · pp. 237–240, beside the Mechanism",
    "She gets her daughter out of the killing ground and makes room for a staggering boy. The two peer along the corridor. With their pursuers running, she drags Clovis to the Mechanism and tells her to run.");
  tie("clovis-home", "clovis-mother", "kin", "Family", "I · p. 237. The mother and daughter are the two fleeing members of the household. This grouping makes no claim about a marriage ceremony.");
  tie("clovis-mother", "clovis", "parent", "Mother", "I · p. 240. The mother’s last effort puts her daughter within reach of the machine that separates this family from the next.");
  const five = [
    ["mayland", "Mayland", "Learns history", [afterFire, afterBlood], "II and III · The Story So Far, Mayland and the first portal",
      "The others believed him dead. He had escaped a year ahead of Evar. The student of history reads repeated destruction as reason to end the library itself. He leads the faction that takes the unconscious Evar away."],
    ["kerrol", "Kerrol", "Believes Evar means it", opening, "II · pp. 20–23, Kerrol’s explanation",
      "Kerrol vouches for Evar’s sincerity while withholding assent to the identification itself. His own promise to find Livira gets Evar to move, but the proposed return to the Mechanism depends on a book Evar no longer has."],
    ["evar", "Evar", "Names the pair", [firstBook, afterFire, argument, wall], "I · ch. 70 and II · pp. 20–23",
      "Evar spent a decade in the Mechanism with Livira’s book. He races home through the pool only to find that the skeer have destroyed both caregivers. Clovis and Kerrol lead him through the open door."],
    ["starval", "Starval", "Trained in stealth", [afterFire, afterBlood, thirdBook], "II · The Story So Far, Starval and III · pp. 261–264",
      "The brother practised in assassination becomes Evar’s opponent. In the mud, the blow that should have killed Evar releases a new resource in his veins. Evar later helps his brother to his feet."],
    ["clovis", "Clovis", "Challenges Evar", [firstBook, argument, afterBlood], "I · pp. 237–240, II · opening dispute and III · The Story So Far, Clovis",
      "Clovis survived a massacre by humans. She challenges the claim that two humans raised her, yet steps between her brothers when Evar turns on Kerrol. Her later decision to take Evar through a portal makes his survival her concern."],
  ];
  five.forEach(([id, name, epithet, refs, loc, note], i) => {
    person("family", id, 105 + i * 181, 434, name, epithet, refs, loc, note, { solid: true, w: 138 });
    if (i) tie(five[i - 1][0], id, "kin", "Siblings", [
      "II · The Story So Far, p. xi. A student of motives and a student of history grow up together, then commit to rival futures for the library.",
      "II · pp. 20–23. The brother who had drawn Evar through the door now has to defend the promise that persuaded him.",
      "III · pp. 261–264. The brothers’ fight tests the difference between the blood in Evar’s veins and the blood Starval expected to shed.",
      "III · The Story So Far, first portal. Both choose the same opening as Mayland. Clovis is bringing an unconscious brother with her.",
    ][i - 1]);
  });
  person("office", "yamala", 1044, 136, "Yamala", "Head librarian", [firstBook, afterFire], "I · pp. 350, 539–541 and II · The Story So Far, Yute",
    "Livira earns the right to know her name well before she can get a meeting. Mayland confronts Yute with Yamala in his power. The next volume identifies the head librarian he killed as Yute’s wife.");
  person("office", "yute", 1262, 136, "Yute", "Deputy and father", [afterFire, secondBook], "II · The Story So Far, p. xi and pp. 355–358",
    "A former assistant, Yute has lived in a partly human body for about a millennium. The deputy who once helped civilians out of the Exchange now offers a third way out of the reading room, separate from his daughter’s.");
  person("office", "yolanda", 1262, 245, "Yolanda", "Returns as a child", [secondBook, afterBlood], "II · pp. 304–309, 351, 355–356 and III · The Story So Far, p. xi",
    "Yute’s missing daughter still looks like a child after years in the library. Her refusal to return to her father comes into focus beside the pools. She offers to realise Irad’s vision while Yute pleads for compromise.", { solid: true });
  const unions = [{ id: "librarians", partners: ["yamala", "yute"], kind: "marriage", at: [1153, 136], label: "Married", pinLabel: true,
    note: "II · The Story So Far, p. xi. The entry for the deputy identifies his late wife by name and office. The attack has already ended the marriage by the time the reader gets this confirmation." }];
  tie("yute", "yolanda", "parent", "Father", "II · pp. 351, 356. Livira addresses Yute’s daughter. When she chooses her route, Yute addresses the gulf between age and youth.");
  person("founders", "jaspeth", 1044, 434, "Jaspeth", "Would destroy it", [afterBlood, thirdBook], "III · The Story So Far, p. x and pp. 142–143",
    "In front of two statues, Yute assigns Jaspeth the argument for burning a whole library to keep a poisonous book from surviving. Mayland takes that side. The statue marks an argument the brothers’ proxies keep renewing.");
  person("founders", "irad", 1262, 434, "Irad", "Built the library", [secondBook, thirdBook], "II · p. 355 and III · pp. 142–143, 363",
    "The builder would keep the record available even when a reader might misuse it. His representative insists on relaxing limits. The final account of where magic can gather describes a settlement among heirs to three positions.");
  tie("jaspeth", "irad", "kin", "Brothers", "III · The Story So Far, p. x. This is the creation story used by Livira and her companions. The novel explicitly allows more than one account.");
  tie("irad", "yolanda", "bond", "Chooses", "II · p. 355. At the pool Yolanda says Irad charged her with representing his cause. The attachment is political.");
  person("ganar", "ganar-father", 229, 567, "Their father", "Stitches the wounds", [dig], "II · ch. 1, the week in the barracks and the morning bell",
    "He uses the skills with which he patches a coat to close the wounds on his son’s back. Ten years later, at the sound of a bar struck like a bell, his daughter still wakes with his saying about a day’s work on her lips.");
  person("ganar", "celcha", 129, 684, "Celcha", "Finds the book", [dig, secondBook, afterBlood], "II · ch. 1, pp. 191–194 and III · The Story So Far, Celcha",
    "She remembers the fear on her brother’s face better than his account of bad luck. Later she puts the same confidence in her judgment of who harmed her people. Lawrence’s recap specifically corrects her blame of Livira and Evar.");
  person("ganar", "hellet", 329, 684, "Hellet", "Takes the book", [dig, secondBook], "II · ch. 1 and pp. 17–18, 34",
    "The younger child takes the punishment. As an adult he uses stones to show how to reproduce shelf order among the stacks. At the library entrance an assistant notices the two companions whom his sister once could not see.");
  person("ganar", "hellet-shell", 329, 816, "The white figure", "Once Hellet", recap, "II · pp. 313, 347–354 and III · The Story So Far, three portals",
    "Yolanda identifies the assistant outside the Mechanism as the former Hellet. His sister’s creation beats him to death in a side chamber. The division of the survivors starts with his blood.", { kind: "artifact", solid: true });
  person("ganar", "machine", 129, 816, "The giant", "Celcha’s creation", recap, "II · pp. 312, 347, 352–354 and III · The Story So Far, Celcha",
    "The mechanical ganar resembles its maker. Its attack tests the protection that Hellet can hold in place. The identity of its victim makes Celcha’s pursuit of vengeance a disaster for her own family.", { kind: "artifact", solid: true });
  tie("ganar-father", "celcha", "parent", "Father", "II · ch. 1. Celcha repeats his morning words even though she has never seen the money they mention.");
  tie("ganar-father", "hellet", "parent", "Father", "II · ch. 1. A week of recovery is allowed for the boy whose flesh his father has sewn together.");
  tie("celcha", "hellet", "kin", "Siblings", "II · ch. 1. After Hellet’s recovery Celcha stands close enough to catch him if he falls on the way back to work.");
  tie("hellet", "hellet-shell", "identity", "Becomes", "II · p. 313. Yolanda identifies the white figure as Celcha’s brother Hellet.", { crossRow: true });
  tie("celcha", "machine", "creation", "Builds", "III · The Story So Far, pp. xi–xii. The maker and the mechanical likeness that acts on her grievance are separate.");
  tie("machine", "hellet-shell", "bond", "Kills", "II · pp. 352–354. The resistance gives way and the creature swings the broken body at Evar.");
  person("peers", "meelan", 501, 576, "Meelan", "Library trainee", [afterFire, afterBlood], "II · The Story So Far, pp. xi–xii and III · Leetar’s entry",
    "Meelan gets out of the fire with Arpix, Jella and Salamonda through the opening Livira makes. He and his sister leave by different routes. In the next account it is Leetar whose name carries the news of his death.");
  person("peers", "leetar", 705, 576, "Leetar", "Diplomatic service", [afterFire, afterBlood, thirdBook], "II · The Story So Far, pp. xi–xii and III · pp. 96, 176",
    "Meelan’s sister works under Lord Algar. With the refugees whom Yute directs, she takes a different way out of Crath from her brother. After his loss she and Livira have the subject of brothers in common.");
  person("peers", "algar", 705, 715, "Lord Algar", "Wants the book used", [secondBook, afterBlood], "II · ch. 46, pp. 362–363 and III · The Story So Far, prisoners",
    "Leetar’s superior has Livira’s manuscript. When he shifts it and the fracture follows, the captive librarian becomes valuable to him. His attempt to use the book leaves Arpix outside the three escaping parties.");
  person("peers", "arpix", 501, 715, "Arpix", "Prisoner and scholar", [secondBook, thirdBook], "II · ch. 46, pp. 362–363 and III · pp. 35–36, 361",
    "The man forced to give Algar his name recognises pages that once hid inside other books. The traveller’s guide to Tru eventually identifies Arpix Eventari as the academic who runs its library.", { solid: true });
  tie("meelan", "leetar", "kin", "Siblings", "II · The Story So Far, p. xi. Lawrence names both occupations in the entry on Meelan.");
  tie("leetar", "algar", "bond", "Serves", "II · The Story So Far, p. xi. Leetar enters the diplomatic corps under Algar. The relationship gives no evidence that she shares his aims.");
  tie("algar", "arpix", "bond", "Holds", "III · pp. 35–36. A soldier removes the gag so the captive can respond to the man who needs a reader.");
  person("hoffman", "ruth", 912, 563, "Ruth", "Owns the shop", [shop], "III · ch. 1, Anne’s first steps",
    "At ninety-three Anne’s great-grandmother is still alive. The bookshop belongs to her even though her son calls the place his library. A run of family duties passes down the page without establishing a transfer of title.");
  person("hoffman", "grandfather", 912, 688, "Grandfather", "Runs the shop", [shop], "III · ch. 1, the rear door and the count",
    "Ruth’s son arranges privacy for customers by letting shelves turn and double back. He leaves his granddaughter to keep count on a dark November afternoon. The bends frustrate her efforts to check the count.");
  person("hoffman", "repairer", 1093, 688, "Anne’s father", "Repaired rare books", [shop], "III · ch. 1, the workshop and Schmidt’s questions",
    "The single door in the rear wall once led to her father’s repair work. His death is one of the things she tells Schmidt. An entrance behind the counter is a memory of his trade, though Anne never sees Yute enter.");
  person("hoffman", "anne-mother", 1274, 688, "Anne’s mother", "Lost to illness", [thirdBook], "III · ch. 20, p. 142, before the statues",
    "A remark about brothers makes Anne think of her own family. She had no siblings and her mother died of tuberculosis before Anne could retain a clear memory of her face. She recognises something of her father in her chin.");
  person("hoffman", "anne", 1093, 818, "Anne Hoffman", "Watches the door", [shop, thirdBook], "III · chs. 1–2 and pp. 337–342, the playground",
    "The girl who missed two entrances later recognises the visitors after an interval that she and they have experienced very differently. They sit down and listen as she tells them what must be passed on to children.", { solid: true });
  tie("ruth", "grandfather", "parent", "Mother", "III · ch. 1. Ruth is explicitly the mother of the man Anne calls Grandfather.");
  tie("grandfather", "anne", "ancestor", "Grandfather", "III · ch. 1. The manager is a grandparent. The family’s shared work in books would not by itself identify which parent is his child.");
  tie("repairer", "anne", "parent", "Father", "III · ch. 1. The workshop and the officer’s question identify the dead parent and what he did.");
  tie("anne-mother", "anne", "parent", "Mother", "III · p. 142. The memory of illness survives even as the woman’s face fades.");
  const vignettes = [
    ["Clovis’s first home", [firstBook], "I · pp. 237–240", "Read down to Clovis from the family she lost. Read sideways to the four brothers she acquired through the Mechanism.", 813, 125, ["Before the five", "there was another family."]],
    ["One disputed inheritance", [secondBook, afterBlood], "II · pp. 355–356 and III · The Story So Far", "Yute’s daughter speaks for one founder. A different sibling takes up the other’s claim. Kerrol goes with Yute.", 1044, 234, ["Mayland chooses", "Jaspeth’s cause."]],
    ["A later appointment", [thirdBook], "III · ch. 50, p. 361", "The guide identifies the prisoner by his full name and later office, far from Lord Algar’s command.", 604, 808, ["In Tru, Arpix runs", "a library of his own."]],
    ["The proprietor", [shop], "III · ch. 1, shop and repair room", "The shop survives two of Anne’s parents. The first chapter still names the oldest woman on this branch as owner.", 1182, 551, ["One owns the shop.", "Another keeps it."]],
  ].map(([name, refs, loc, note, x, y, lines]) => ({ name, ...cite(refs, loc, note),
    marks: lines.map((text, i) => ({ at: [x, y + i * 23], text, size: 18, italic: true })) }));
  const routes = [[], [], []];
  function follow(v, id, name, note, rows) {
    const visits = rows.map(([key, label, url, locator, detail]) => ({
      id: id + "/" + key, place: nodes.find(n => n.id === key).name, label, locator, note: detail, refs: [byBook[v].indexOf(url)],
    }));
    routes[v].push({ name, note, visits, stops: visits.map(a => a.place), refs: unique(visits.flatMap(a => a.refs)) });
  }
  follow(0, "memory", "Mothers lost and remembered",
    "Clovis loses her first home to violence. The Mechanism takes other children away from their families by consuming their time. Their memories give a single artificial face five different histories.", [
    ["clovis-home", "Three absent faces", firstBook, "I · p. 237, the fleeing pair", "Notice the number of brothers Clovis loses in the slaughter. Later, the word brother in her mouth can refer to any of four new people."],
    ["clovis-mother", "Making way", firstBook, "I · pp. 238–240, the corridor", "The mother first moves her daughter out of a stranger’s path and then, under immediate threat, puts her in the path of the machine. Her effort to keep the girl alive will put them generations apart."],
    ["clovis", "The only survivor in her account", firstBook, "I · pp. 120, 237–240", "The other children can think of time as the reason their parents are gone. For Clovis the enemy has a shape. Later she is asked to believe that her new family owes its existence to people of that very kind."],
    ["assistant", "An ivory face", firstBook, "I · p. 77, Evar remembers childhood", "The children supply the face with their own memories. The recollection explains how the Assistant can remind Clovis of someone whose life Livira could never have shared."],
    ["evar", "The common childhood", wall, "I · reading room history and pp. 36–38, the simultaneous return", "Evar can date the new household to the instant the five stumbled back together. His first family had already lived out its time by the day he came back."],
  ]);
  follow(0, "duty", "The changing guardians",
    "Follow who is responsible for a child, from Teela’s grip on the Dust to the brothers and sister who take over when the two guardians fall.", [
    ["teela", "A hand lost in the crowd", well, "I · ch. 1, alarm at the huts", "The woman who had just pulled Livira away from a fight now tries to keep hold of her through the panic. A collision tears the girl away. No one formally hands her over."],
    ["livira", "A warning in time", firstBook, "I · p. 25, the dust-bear", "The child is already looking after someone else. Her shout interrupts Malar just as the ground ahead of him erupts. He has a moment to throw himself backwards."],
    ["malar", "Children off the horses", firstBook, "I · pp. 50–54, arrival and march", "Watch Malar’s role change over a few streets. He lifts children down from the horses, brings the group off the main street and marches them towards the steps that divide their futures."],
    ["soldier", "Care measured in centuries", afterFire, "II · The Story So Far, Malar", "The recap counts the years Malar spends in the Soldier and credits him with raising five children alongside Livira. The military title now describes a member of a household."],
    ["assistant", "A name she knows", firstBook, "I · pp. 551–553, Carlotte and the circle", "The Assistant addresses Carlotte by name as the light appears. The puzzled response is a clue to the difference between the person doing the work and the face a friend can recognise."],
    ["evar", "Too late to intervene", firstBook, "I · ch. 70, pp. 554–555", "Evar returns able to act physically but too late to save the Assistant. The one human name he speaks over her shattered body identifies the writer he tried to find."],
    ["kerrol", "The open door", afterFire, "II · The Story So Far, conclusion of Book One", "The reader’s first view of the household through Evar has become a scene in which he needs leading. Kerrol and Clovis take responsibility for him together."],
  ]);
  follow(1, "belief", "A disputed recognition",
    "Each member of the adopted family has a different reason for acting on Evar’s story. Compare what Kerrol actually believes with the promise he used to get Evar through the door.", [
    ["livira", "Following unseen", afterFire, "II · The Story So Far, ghosts outside the chamber", "Livira is close enough to follow Evar and unable to make herself known. The reader enters the next volume with knowledge unavailable to the siblings hearing his story."],
    ["malar", "Another voice lost", afterFire, "II · The Story So Far, Malar and the Soldier", "The same obstacle holds for the second ghost. Malar’s survival would help to settle the dispute if he could speak to them, but losing the body also removes the means of communication."],
    ["evar", "Two identifications", argument, "II · opening confrontation, Evar’s outburst", "Evar’s claim goes beyond recognising a writer. He asks his siblings to accept that the woman and her fellow human were there during the children’s entire upbringing."],
    ["clovis", "Breaking up a fight", argument, "II · intervention between Evar and Kerrol", "Disbelief and loyalty coexist in the same gesture. She catches Evar’s wrist before the blow lands. Both the angry man and his intended victim are her brothers."],
    ["kerrol", "A promise with a condition", argument, "II · explanation of the Mechanism", "Kerrol can defend the truthfulness of Evar’s report while still looking for a practical way to test it. The missing book defeats his proposal before the group can return to the machine."],
  ]);
  follow(1, "wound", "What Celcha cannot repair",
    "The siblings exchange the burden of punishment. The older sister’s later attempt to avenge harm threatens the person who took the first blow for reading.", [
    ["ganar-father", "The seam", dig, "II · ch. 1, allowed week of recovery", "The seams in a jacket give Celcha a way to describe her father’s labour. The nightly muttering in the barracks tells her that his needle has reached only part of the damage."],
    ["hellet", "Someone listening", dig, "II · ch. 1, queue to resume work", "Celcha watches for signs that her brother may fall. What she sees in his eyes instead convinces her that he is in contact with someone she cannot perceive."],
    ["starval", "An intervention across time", afterBlood, "III · The Story So Far, Celcha’s entry", "The later account names Starval alongside Mayland in the manipulation of the siblings. It gives the reader a way to assess the guidance without relying solely on what Celcha saw in the queue."],
    ["mayland", "A weapon inside", afterBlood, "III · The Story So Far, brothers and the library war", "The aim was to make an assistant who could work against the library from within. Mayland’s commitment to Jaspeth makes the family’s ordeal part of a much older dispute."],
    ["celcha", "A mistaken accusation", afterBlood, "III · The Story So Far, mechanical ganar", "The recap corrects the identities of the people she holds responsible. Her determination to punish Livira and Evar sends her likeness against an obstacle she could hardly wish to destroy."],
    ["machine", "The stopped attack", secondBook, "II · pp. 347, 352, the invisible wall", "The giant appears to stop in mid-lunge. Hellet is jolted backwards. As pieces of him break free the strain of holding off the thing built by his sister becomes visible."],
    ["hellet-shell", "The cost of resistance", afterBlood, "III · The Story So Far, floor of the side chamber", "The life the father once helped preserve ends under the mechanical ganar’s blows. The openings in the floor carry the survivors away in three different companies."],
  ]);
  follow(1, "fathers", "The deputy’s divided house",
    "A marriage between librarians does not settle how much of the library to open. Yute’s daughter has the authority to offer a different answer from her father’s.", [
    ["yamala", "An argument within the marriage", secondBook, "II · pp. 148, 184–185", "The head librarian wanted greater freedom of access. Her husband’s willingness to keep restrictions puts a family disagreement at the heart of the institution’s rules."],
    ["yute", "The third pool", secondBook, "II · p. 356, a father addresses his daughter", "He speaks of the impossibility of making youth hear age as he intends. Even his command of languages cannot make agreement possible beside these openings."],
    ["yolanda", "A different commission", secondBook, "II · pp. 355–356, the second pool", "The child stands beside the pool where Leetar is grieving. She announces whose cause she represents and goes through without waiting for her father to win the argument."],
    ["irad", "Freer access", afterBlood, "III · The Story So Far, second portal", "The company entering with Livira includes people who want to remove restrictions and people in immediate need of refuge. Yolanda supplies the policy, not a declaration by every traveller."],
    ["jaspeth", "The opposing cause", afterBlood, "III · The Story So Far, first portal", "Mayland’s party offers the other extreme. Its inclusion of an unconscious brother makes this distinction between choice of policy and means of survival unusually stark."],
    ["kerrol", "A single companion", afterBlood, "III · The Story So Far, third portal", "Only Kerrol follows the deputy. For once the brother who reads other people’s motives must commit himself in public by walking away from the rest of his family."],
  ]);
  follow(2, "keepers", "Who inherits a duty?",
    "At Hoffman’s, a job moves between generations without a sale. When the visitors return, it is Anne who passes on what she has seen.", [
    ["ruth", "The owner lives", shop, "III · ch. 1, the family matriarch", "Anne has been given a precise age for Ruth and has her own ideas about how old she looks. The opening assigns the property to the oldest of four generations."],
    ["grandfather", "A library by courtesy", shop, "III · ch. 1, first steps and counting visitors", "The proprietor’s son uses a grander name for the second-hand shop. He decides how the shelves stand and gives Anne a way to check who may still be among them."],
    ["repairer", "A door to a lost occupation", shop, "III · ch. 1, rear wall", "A repair workshop explains the one door in the back. The family history of rare books helps Anne rule out an ordinary explanation for a sound behind the shelves."],
    ["anne-mother", "The absent face", thirdBook, "III · ch. 20, p. 142", "At the statues Anne considers what the question of brothers means to an only child. Her mother’s death has left her too little memory to compare the two faces."],
    ["anne", "The duty to remember", thirdBook, "III · pp. 340–342, bench in the playground", "An older Anne sits with visitors who think they have returned promptly. What she has to say about the camps takes hours. Mayland asks about her work with the children."],
    ["mayland", "A listener from another age", thirdBook, "III · pp. 338, 341–342", "Kerrol thinks Mayland is looking for power. Instead he finds himself on a bench hearing how children can learn about atrocities which happened before their birth."],
    ["kerrol", "Returning to the argument", thirdBook, "III · pp. 340, 358, Anne and the centre", "Kerrol introduces his brother to Anne. At the centre he suggests a new library might be built with what remains. The question of what memories can do now carries the weight of Anne’s account."],
  ]);
  follow(2, "brothers", "A brother in the pages",
    "Livira meets her first family again and takes stock of the second. Evar’s connection to the library lets him survive in a way the household could never have predicted.", [
    ["dust-mother", "The familiar hut", thirdBook, "III · ch. 3, pp. 21–23", "Livira heads for the little dome of mud bricks almost involuntarily. She recognises her mother inside it long before any explanation of the journey can be offered."],
    ["livira", "Two families", thirdBook, "III · p. 176, conversation with Leetar", "She counts those she raised with Malar alongside the people born on the Dust. The thought occurs when the conversation turns to the brothers who have been lost."],
    ["leetar", "Another sister", thirdBook, "III · pp. 96, 176", "A companion on the second path has a particular reason to ask about brothers. Grief brings Leetar and Livira closer than the difference between their childhoods might suggest."],
    ["meelan", "A name in the list of dead", afterBlood, "III · The Story So Far, Leetar and p. 30", "Livira counts both Meelan and Malar dead. She still thinks of Evar as wounded and carried away. That distinction keeps the search for him alive."],
    ["starval", "A blow in the mud", thirdBook, "III · pp. 261–264, dagger and blood", "The fight brings the library’s blood out into the open. What should be a fatal wound will not keep bleeding. Starval survives the encounter too."],
    ["evar", "Visits between stories", thirdBook, "III · ch. 50, p. 365, the last reading", "Evar can visit the pages of more than one story. The tower Livira made for him gives the book’s closing reunion a particular address within that wider freedom."],
  ]);
  const bands = [
    ["chamber", "I · The adopted family", 24, 907, 74, 479],
    ["office", "Yute’s household", 927, 1376, 74, 310],
    ["founders", "The founding dispute", 927, 1376, 353, 479],
    ["dig", "II · Arthran", 24, 411, 499, 893],
    ["city", "The separated readers", 428, 786, 499, 893],
    ["shop", "III · Hoffman’s Books", 805, 1376, 499, 893],
  ].map(([id, label, left, right, top, bottom]) => ({ id, label, left, right, top, bottom, kind: "house" }));
  return view("-kin", "Who raised the five?",
    "Read up from Evar through two borrowed bodies, then across to Clovis and the family she lost. The five grew up together after vanishing generations apart. Follow the lower branches for other duties that survive a death, from stitching a son’s wounds to keeping a bookshop.",
    { chart: "genealogy", cartouche: [700, 39], houses, nodes, edges, unions, vignettes, keyLabels: { possession: "inhabits" }, bands }, routes);
}


// The drop and the key distinguish seeing from knowing. The only book
// on the middle line changes hands. The buried room is deliberately
// disconnected. At the foot the sound stops short of either visitor.
function witnesses() {
  const { view, cite } = edition([[firstBook, well], [dig], [shop]], [
    "The light comes first. Livira later notices silver where the assistant lay. The key represents the rule she reads aloud to Arpix. He helps at the wall, but Livira emerges from the pool without him.",
    "The first chapter gives the sequence of the handoff. Hellet and Celcha disagree about his intention.",
    "Anne identifies the cause of the second impact. She cannot account for the first or say how either stranger entered.",
  ]);
  const spec = [];
  let v = 0;
  const add = m => spec.push({ ...m, books: [titles[v]] });
  const label = (x, y, text, size = 23, style = "caption", tint = "ink") => add({ mark: "text", at: [x, y], text, style, size, tint });
  const stroke = (points, tint = "gold", weight = 2, line = "solid") => add({ mark: "rule", points, weight, tint, line });
  function card(id, x, y, w, title, tint, evidence, size = 32, shape = "plain") {
    add({ id, mark: "card", box: [x - w / 2, y - 36, w, 72], title, tint, size, shape, ...evidence });
  }
  function connect(from, to, name, tint, evidence, extra) {
    add({ id: from + "-" + to, mark: "link", from, to, name, tint, weight: 4, arrow: "end", ...evidence, ...extra });
  }
  function symbol(id, name, at, path, tint, evidence, fill) {
    add({ mark: "shape", id, name, at, path, tint, weight: 4, ...evidence, ...(fill && { fill }) });
  }
  const first = note => cite([well, firstBook], "I · ch. 1, the scrap, pp. 134–140, 168–169, 185–188", note);
  const second = note => cite([firstBook], "I · pp. 353, 363–371, search and instruction", note);
  label(882, 78, "I · How does Livira get back?", 45, "title");
  label(883, 125, "Seeing the blood comes before learning its use.", 26);
  card("raven", 183, 243, 244, "With the Raven", "teal", first(
    "Livira fears she will be the one sent away if the trainees miss their two-day deadline. The scrap from the Dust gives her a reason to follow the Raven. A fallen woman lies beside a circle of light."), 33);
  symbol("drop", "Silver on the floor", [414, 237], "M0 -56 C-9 -30 -34 -8 -34 11 C-34 57 34 57 34 11 C34 -8 9 -30 0 -56 Z", "blue",
    cite([firstBook], "I · pp. 185–186, 280, 371, the injured assistant",
      "The hand reaches towards the circle. Much later, lifting the injured assistant exposes a silvery patch where her head lay. Livira will remember that shimmer as she reads."));
  label(414, 312, "Silver under her head.", 21);
  connect("raven", "drop", "Guided passage", "blue", cite([firstBook], "I · ch. 22, pp. 185–186 and p. 280",
    "The broken line spans two moments at the same place. The bird watches the prone figure. Only when the body moves does Livira see what lies beneath."), { line: "dashed", arrow: "none" });
  card("rooms", 703, 243, 318, "Yamala’s quarters", "ink", second(
    "Three years of failure take Livira to the door of the head librarian’s quarters. Later she and Arpix face the problem of getting inside a locked book."), 34);
  symbol("learn", "Knowing what to do", [967, 243],
    "M-16 -9 C-28 -49 -80 -28 -80 0 C-80 32 -27 46 -16 9 H27 V28 H43 V9 H55 V20 H72 V-9 Z", "gold", second(
      "Livira reads aloud that a circle drawn in the blood of a white being opens a way to the wood. The key here represents that knowledge. The assistant’s injury has supplied the material."), "gold");
  add({ mark: "shape", points: arc(919, 243, 14, 14, 0, 360, 20), fill: "paper", tint: "gold", weight: 3 });
  connect("rooms", "learn", "What she learns", "gold", second("The search and the reading are separate. Arpix comes through from the bedroom as Livira repeats the instruction."), { arrow: "none" });
  label(967, 312, "She learns how.", 21);
  card("return", 1211, 243, 233, "Livira alone", "teal", cite([firstBook], "I · ch. 46, pp. 389–390, chamber wall and pool",
    "Arpix suggests a smaller ring. Livira closes the circle, walks into it and comes out of a pool in the Exchange. She has help at the wall and no companion on arrival."), 34, "round");
  connect("learn", "return", "Another crossing", "teal", cite([firstBook], "I · ch. 46, pp. 389–390", "Livira brings a brush from the bookbinders and turns it as she walks. There is just enough blood to complete the circuit."));
  stroke([[54, 343], [1346, 343]]);

  v = 1;
  const face = note => cite([dig], "II · chapter 1, first dig face and overseer", note);
  label(544, 410, "II · Whose hands hold the book?", 44, "title");
  card("finder", 193, 497, 239, "Celcha", "teal", face("Celcha tears into the dried mud, pulls out a book and prises the pages apart. She holds it to the flame."), 44);
  label(193, 569, "She finds it.", 27);
  symbol("handoff", "One book changes hands", [543, 499],
    "M0 -26 Q-46 -61 -116 -49 V30 Q-58 20 0 58 Q58 20 116 30 V-49 Q46 -61 0 -26 Z", "red",
    face("Hellet snatches it just before the overseer appears. He blames bad timing. Celcha remembers the fear on his face and thinks he knew. Admitting her part would expose both to punishment."), "gold");
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = 467 + i * 14;
      stroke([[543 + sign * 18, y + 16], [543 + sign * 54, y + 3], [543 + sign * 95, y]], "red", 2.4);
    }
  }
  stroke([[543, 475], [543, 553]], "red", 3.5);
  card("holder", 895, 497, 237, "Hellet", "red", face(
    "The overseer catches Hellet with the book. His punishment follows from having it at that moment. He and his sister disagree about whether he meant to protect her."), 44, "round");
  label(895, 569, "He takes ten lashes.", 27);
  connect("finder", "handoff", "A single volume", "teal", face("Celcha is the first to open it."));
  connect("handoff", "holder", "Just before discovery", "red", face("A corner hides the overseer until the book has changed hands."), { weight: 7 });
  label(545, 619, "He blames timing. She remembers fear.", 27);
  stroke([[1060, 373], [1060, 623]], "gold", 2, "dashed");
  label(1216, 402, "Ten years later", 20, "heading");
  symbol("collection", "A different discovery", [1216, 502],
    "M-98 60 V-60 H98 V60 Z M-98 -20 H98 M-98 20 H98", "ink",
    cite([dig], "II · chapter 1, the gap beyond chamber 79", "Hellet opens a gap in the wall. Celcha holds up her lamp and sees rows of shelving. This discovery comes ten years after the punishment."));
  for (let j = 0; j < 3; j++) times(14, i => {
    const x = 1130 + i * 13, y = 479 + j * 40;
    stroke([[x, y], [x + (i % 3 === 1 ? 5 : 0), y - 24 - (i % 4) * 3]], ["ink", "teal", "red"][i % 3], 7);
  });
  label(1215, 611, "His pick opens a room.", 22);
  stroke([[54, 654], [1346, 654]]);

  v = 2;
  const aisle = note => cite([shop], "III · chapter 1, two impacts and the divider", note);
  const reflection = note => cite([shop], "III · chapter 1, the tall man and the window", note);
  label(700, 713, "III · Who escaped Anne’s count?", 42, "title");
  card("first", 162, 797, 229, "1 · Aisles", "ink", aisle(
    "Anne hears a book hit the floor out of sight. The bends that protect readers’ privacy prevent her from checking who is there."), 33);
  card("own", 485, 797, 245, "2 · Counter", "teal", aisle(
    "Startled, Anne drops her own book. A further sound brings her out from behind the divider. The bell rings as Schmidt enters."), 33);
  connect("first", "own", "A few seconds later", "teal", aisle("The sound from the back of the shop startles Anne into dropping the second book."));
  label(160, 877, "Whose book?", 24);
  label(478, 877, "Anne’s own.", 24);
  stroke([[658, 744], [658, 900]], "gold", 2, "dashed");
  card("kerrol", 814, 797, 225, "Kerrol", "red", cite([shop], "III · chapter 1, Schmidt steps back, and chapter 2, the street door",
    "Anne sees a tall man emerge from the aisles. He guides Schmidt to the door. Anne has missed his arrival."), 35);
  label(814, 877, "Out of the aisles", 23);
  symbol("glass", "One reflection", [1009, 794], "M-34 45 V-45 H34 V45 Z M-19 15 L13 -23 M-8 26 L22 -9", "blue", reflection(
    "Looking toward the street, Anne catches a reflection. She turns and finds the second stranger behind her."), "blue");
  card("yute", 1222, 797, 209, "Yute", "blue", cite([shop], "III · chapter 2, after Schmidt leaves",
    "Yute identifies himself and Kerrol. Their names explain whom Anne saw. How they came in and what made the first book fall remain open."), 35);
  label(1221, 877, "Behind her", 23);
  connect("glass", "yute", "She turns", "blue", reflection("The window shows one person behind her. Anne turns and sees him directly."), { line: "dotted" });
  return view("-witnesses", "What can they tell?",
    "Open the drop, the key and the book between the siblings. Each marks the instant when a reader might assume too much. Below, the arrow connects the sounds. Neither sound identifies a visitor.",
    { chart: "diagram", archetype: "board", cartouche: [213, 104], subtitle: "Three readers and their limits", spec });
}

// A single scene in Overdue. The throw belongs to Sarah’s mime, so only
// its broken arc reaches the key. The cat’s pursuit has a solid line.
function missingPages() {
  const { turned, round } = require("../kit/shapes");
  const title = "Missing Pages", sources = [
    "https://read.amazon.com/kp/embed?asin=B0DNZM5TL3",
    "https://www.marklawrence.buzz/2023/06/overdue-library-trilogy-short-story.html",
    "https://www.marklawrence.buzz/2024/02/two-more-short-stories-from-library.html?m=0",
    "https://www.marklawrence.buzz/2024/12/missing-pages.html",
    "https://www.patreon.com/marklawrenceauthor/posts/patreon-books-174561235",
  ];
  const spec = [];
  const add = m => spec.push({ ...m, books: [title] });
  const sight = (id, range, note) => ({ id, note, locator: "Overdue · Kindle sample, locations " + range, refs: [0] });
  const text = (x, y, text, size, style = "caption", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const card = (x, y, title, tint, evidence, w = 304) =>
    add({ mark: "card", box: [x - w / 2, y - 31, w, 62], title, size: 41, tint, shape: "plain", ...evidence });
  function draw(points, tint, weight, fill, more) {
    if (fill) points = [...points, points[0]];
    add({ mark: "shape", points: points.map(p => p.map(round)), tint, weight, fill, ...more });
  }
  const curve = (points, tint, weight) => draw(smooth(points), tint, weight);
  text(870, 92, "Is Wentworth just watching dust?", 58, "title");
  text(870, 147, "In Overdue, Marie addresses her dead twin.", 31);
  card(226, 254, "Marie", "ink", sight("marie", "169–187",
    "At Blackponds, Marie reminds her twin that she is dead. When Sarah points to Wentworth watching them, Marie says the cat is staring at specks of dust."));
  text(226, 311, "She blames drifting dust.", 29);
  card(666, 254, "Sarah", "red", sight("sarah", "169–200",
    "Sarah thinks Wentworth can see her. When Marie insists on silence, Sarah pretends to seal her lips and lock them shut."));
  text(666, 311, "She mimes locking her lips.", 29);
  [[86, 331, 4], [165, 374, 6], [244, 341, 5], [290, 386, 3], [328, 345, 4], [390, 373, 6], [462, 336, 3]]
    .forEach(([x, y, r]) => draw(ring(x, y, r), "gold", 2, "gold"));

  // Raised tail, far paws, then the near side. Rounded outlines allow
  // the spine, shoulders and hocks to follow one another in the leap.
  const fur = (points, fill = "teal", more) => draw(smooth(points, 7, true), "ink", 5, fill, more);
  fur([[362, 452], [288, 453], [175, 401], [107, 399], [71, 426], [72, 454], [94, 457],
    [126, 437], [173, 443], [279, 498], [356, 501]]);
  fur([[389, 502], [342, 551], [237, 574], [203, 565], [184, 542], [160, 542], [159, 559],
    [216, 604], [245, 610], [363, 590], [459, 550]], "ink");
  fur([[742, 500], [830, 515], [915, 518], [1009, 480], [1030, 485], [1032, 503],
    [1010, 519], [928, 566], [788, 579]], "ink");
  fur([[306, 471], [350, 423], [459, 397], [640, 408], [734, 397], [792, 359],
    [838, 358], [886, 375], [908, 400], [944, 404], [944, 426], [919, 451], [879, 458],
    [850, 486], [909, 472], [1001, 441], [1037, 447], [1041, 463], [1023, 477],
    [934, 514], [824, 559], [749, 562], [614, 560], [510, 547], [458, 566],
    [407, 569], [351, 619], [320, 656], [295, 655], [286, 644], [313, 616], [339, 561],
    [311, 525]], "teal", { name: "Wentworth in pursuit", ...sight("wentworth", "187–200",
      "Wentworth runs into the aisles after the key. The story gives the cat a very definite quarry even though Sarah threw nothing solid.") });
  // The nearer ear folds over the outline of the head.
  draw([[775, 379], [740, 336], [822, 355], [842, 380]], "ink", 5, "teal");
  draw([[783, 368], [765, 348], [807, 362]], "ink", 3, "rose");
  draw([[832, 357], [850, 324], [862, 365]], "ink", 5, "teal");
  draw([[861, 395], [873, 383], [894, 388], [878, 404]], "ink", 4, "gold");
  draw(ring(881, 392, 3, 7), "ink", 3, "ink");
  draw([[927, 403], [949, 401], [946, 417]], "red", 4, "red");
  for (let i = 0; i < 3; i++) {
    curve([[906, 421 + 4 * i], [943, 417 + i * 8], [984, 399 + i * 15]], "ink", 2.2);
    const x = 438 + 59 * i, y = 401 + i * 2;
    draw(ribbon(smooth([[x, y], [x + 23, 438], [x + 15, 479 - i * 7]]), 20, 1), "teal", 2.5, "teal");
    curve([[x + 19, y + 5], [x + 33, 426], [x + 35, 441]], "teal", 2.5);
    curve([[1001 + 8 * i, 442 + i * 2], [1007 + 8 * i, 448 + i * 2], [1007 + 8 * i, 455 + i * 2]], "ink", 2);
    curve([[137 + 25 * i, 396 + i * 5], [129 + 25 * i, 420 + i * 4], [136 + 25 * i, 436 + i * 5]], "teal", 5);
  }
  curve([[940, 419], [932, 432], [912, 440], [906, 436]], "ink", 3);
  curve([[795, 408], [784, 425], [798, 419], [789, 442], [809, 431]], "teal", 3);
  curve([[653, 419], [630, 440], [645, 436], [625, 459]], "teal", 3);
  curve([[340, 452], [377, 436], [397, 438]], "teal", 5);
  curve([[336, 463], [353, 454], [371, 453]], "teal", 3);
  curve([[408, 569], [453, 509], [412, 469], [358, 468]], "ink", 4);
  curve([[846, 488], [797, 518], [758, 522]], "ink", 4);
  curve([[790, 394], [765, 419], [760, 465]], "teal", 6);
  curve([[768, 397], [744, 423], [739, 449]], "teal", 4);
  text(690, 637, "Wentworth gives chase.", 39, "title", "teal");

  const turn = points => turned(points, -12, 1145, 404);
  draw(turn([...arc(1145, 404, 44, 44, 17, 343, 36), [1321, 391], [1321, 454],
    [1294, 454], [1294, 426], [1262, 426], [1262, 442], [1235, 442], [1235, 417]]), "red", 5, "gold",
    { name: "An imaginary key", line: "dashed", ...sight("key", "187–200",
      "Wentworth chases Sarah’s imaginary key into the aisles.") });
  draw(turn(ring(1145, 404, 22, 22, 26)), "red", 4, "paper", { line: "dashed" });
  text(1197, 538, "An imaginary key", 31, "label", "red");
  add({ mark: "link", name: "The toss", from: "sarah", to: "key", via: [[958, 226]], bend: "arc",
    arrow: "end", tint: "red", line: "dashed", weight: 4, ...sight("toss", "187–200",
      "The broken arc traces a gesture. There is no metal key to follow through the air.") });
  add({ mark: "link", name: "After the key", from: "wentworth", to: "key", arrow: "end", tint: "teal", weight: 5,
    ...sight("chase", "187–200", "The chase follows the throw. Dust could account for a stare. Why would it send Wentworth racing after Sarah’s gesture?") });

  // A book ledge sets off the second encounter at the till.
  for (const side of [0, 1]) {
    let inset = 75;
    [92, 109, 83, 75, 98].forEach((h, i) => {
      const w = [30, 23, 38, 28, 22][i], x = side ? 1400 - inset - w : inset;
      const tint = ["teal", "ink", "red", "gold", "ink"][i];
      draw(box(x, 674 - h, w, h), "ink", 2, tint);
      for (const y of [684 - h, 691 - h, 660]) draw([[x + 3, y], [x + w - 3, y]], tint, 3);
      inset += w + 3;
    });
  }
  draw(box(60, 675, 1280, 12), "ink", 3, "gold");
  text(700, 733, "A visitor at the counter", 22, "heading", "red");
  card(230, 791, "A purr", "teal", sight("purr", "200–215",
    "Wentworth springs onto the counter. Marie warns the stranger that the cat bites. A rumble she takes for machinery outside turns out to be Wentworth purring."));
  text(230, 856, "Marie had expected a bite.", 29);
  card(700, 791, "A nod", "red", sight("nod", "200–215",
    "The stranger greets Wentworth by name and seems to nod toward Sarah. Marie dismisses the idea. His knowledge of the cat is clearer than his view of her sister."));
  text(700, 856, "Is it meant for Sarah?", 29);
  card(1170, 791, "Into the aisles", "teal", sight("follow", "215–244",
    "The visitor introduces himself as Yute. A friend asked to meet him here, though he cannot say why. He heads into the aisles with Wentworth following."));
  text(1170, 856, "The cat follows Yute.", 29);
  const contents = [
    ["overdue", "Overdue", [0, 1], "Overdue · 29 June 2023 and Kindle locations 169–244",
      "Lawrence names Wentworth and Yute as the recurring characters of the separately published story. Watch how the cat changes course at Blackponds, first following an imaginary key and then the visitor."],
    ["returns", "Returns", [2, 4], "Returns · 12 February 2024 and Lawrence’s story list, entry 1.6",
      "A book leaves the library. Two librarians, including Yute, go after it. Lawrence also names Livira and Wentworth. The title belongs both to this story and to the ebook pairing it with About Pain."],
    ["pain", "About Pain", [2, 4], "About Pain · 12 February 2024 and Lawrence’s story list, entry 1.7",
      "The other story in the pair follows what two readers take from a book at different points in their lives. Lawrence names Clovis as one of the two and lists Livira and Volente among the characters."],
    ["tabula", "Tabula Rasa", [0, 3], "Missing Pages · Kindle introduction, locations 38–72 and announcement of 15 December 2024",
      "The collection adds a fourth story to the three already available. Lawrence connects its title with the promise and anxiety of a blank page. The introduction leaves the story’s events open."],
  ];
  contents.forEach(([id, title, refs, locator, note], i) =>
    add({ mark: "card", id, title, refs, locator, note, box: [64 + 325 * i, 892, 297, 40], size: 25, tint: i ? "ink" : "teal" }));
  const limits = "The Kindle sample ends in Overdue. Sarah’s key is imaginary. The passage leaves open whether Yute sees her. The four titles below the scene link to Lawrence’s descriptions of the collection.";
  return { id: companion + "-missing-pages", companion, title, name: "A key made of air", category: "Fantasy",
    author: "Mark Lawrence", sources, preview: [0, 0, 1400, 960],
    note: "In the opening of Overdue, Marie and Sarah disagree about what has caught Wentworth’s eye. Follow the broken arc of Sarah’s gesture and the solid arrow of the chase. At the counter, listen for a purr and watch for a much less certain greeting. Select a title along the foot of the picture to compare the four stories.",
    geography: { chart: "diagram", archetype: "board", cartouche: [216, 112], subtitle: "Overdue · Kindle sample", spec },
    books: [{ title, sources, limits, routes: [] }] };
}

for (const make of [land, timeline, family, witnesses, missingPages]) write(make());
