// node tools/generators/library-trilogy.js [data/library-trilogy[-timeline|-kin|-witnesses|-missing-pages]]
const fs = require("node:fs");
const path = require("node:path");
const { group, line, shape, box, arc, arrow, ring, rough, ribbon, smooth, times, hachures, strata } = require("../kit/shapes");
const { panel } = require("../kit/map");
const { tree } = require("../kit/tree");
const { shelf } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const plates = require("../../data/plates/series.json");

const companion = "library-trilogy";
const titles = ["The Book That Wouldn’t Burn", "The Book That Broke the World", "The Book That Held Her Heart"];
const urls = id => plates["the-book-that-" + id].sources.map(s => s[1]);
const [, , wall, guide] = urls("wouldnt-burn");
const [, close, argument] = urls("broke-the-world");
const [shop] = urls("held-her-heart");
const dig = "https://www.everand.com/book/768302744/The-Book-That-Broke-the-World";
const readers = "https://www.goodreads.com/topic/show/22416231-the-book-that-wouldn-t-burn-the-book-that-wouldn-t-burn-1-may-15-202?page=2";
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
  const { view } = edition([[wall], [dig], [shop]], [
    "The lengths on the wall follow Evar’s estimates. The reading room and its corridor are enlarged. Only the wall sketch uses the compass.",
    "Chapter 1 gives the east and west views from the rise. The section compresses the descent and leaves the tunnel bearings open. The first book comes from a different day.",
    "The rear door, four windows and bends in the shelving belong to the shop. Their spacing, the counter position and the sightline angles are schematic. The first impact has no exact location.",
  ]);
  const divide = 730, split = 417;
  const room = panel(0, 0, divide, split), site = panel(0, split, divide, 960), store = panel(divide, 0, 1400, 960);
  const anchors = {
    walk: [115, 241], north: [435, 241], mouth: [595, 241], mechanism: [595, 102],
    rise: [325, 567], tunnel: [424, 582], junction: [342, 746], breach: [513, 803],
    fall: [890, 250], counter: [855, 657], anne: [1053, 621], glass: [1076, 775], yute: [1183, 531],
    side: [1261, 544], door: [1284, 775], street: [1284, 886],
  };
  const { walk, north, mouth, rise, tunnel, junction, breach, counter, anne, side, door, street } = anchors;
  const stop = (at, dx, dy) => ({ at, offset: [dx, dy], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Wall": stop(walk, 0, 22), "North door": stop(north, -39, -31), "Second opening": stop(mouth, 5, 22),
      "Rise": stop(rise, 0, -29), "Tunnel mouth": stop(tunnel, 23, -65),
      "Chamber 79": stop(junction, -54, -65), "Breach": stop(breach, 0, 83),
      "Counter": stop(counter, 14, -94), "Shop floor": stop(anne, 29, -63), "Far side": stop(side, 2, -43),
      "Street door": stop(door, -23, -50), "Street": stop(street, -32, 15),
    },
    titles: {
      "I · Evar’s walk": [199, 215, 0, 23, "plain"], "Mechanism": [594, 47, 0, 18, "plain"],
      "One mile": [266, 322, 0, 22, "warning"], "Half a mile": [516, 322, 0, 21, "warning"],
      "Only his gaze goes farther": [358, 387, 0, 23, "plain"],
      "II · Arthran": [345, 465, 0, 28, "region"], "Mountains · West": [144, 498, 0, 21, "plain"],
      "Salt lake · East": [605, 546, 0, 21, "sea"], "Ten years later": [168, 644, 0, 25, "warning"],
      "The buried books": [581, 690, 0, 21, "plain"], "Rightmost tunnel": [373, 852, 0, 20, "plain"],
      "III · Hoffman’s Books": [1044, 61, 0, 29, "region"],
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
  return {
    ...view("", "What the shelves hide",
      "Three separate sketches. Evar looks down the corridor. Celcha looks through a breach. At Hoffman’s Books the shelves bend out of sight. The open books mark the two sounds in order. Follow the dots from Anne to the glass and back to Yute. The red arrow at the door belongs to Schmidt.",
      { chart: "land", survey: true, climate: "none", cartouche: [196, 55], compass: [441, 99], panels: { x: [divide] } }, routes),
    scene: group(frame(room, "#f1e2bd"), frame(site), frame(store, "#f3e8cd"),
      chamber(anchors), excavation(anchors), hoffman(anchors)),
    // II, chapter 1, Celcha crests the rise. These traces describe the
    // westward view in section, without assigning the tunnels a bearing.
    land: {
      ridges: [[[64, 583], [102, 554], [138, 542], [175, 568], [207, 557], [239, 583]]],
      hills: [[[257, 583], [293, 571], rise, [365, 575], [397, 579]]],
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

// The horizontal unit is a passage in the telling, including the return
// to the dig face after the novel has already announced the punishment.
function timeline() {
  const { view, cite, sources, byBook } = edition([[guide, readers], [dig, argument, close], [shop]], [
    "A plot guide supplies Livira’s two crossings. Readers recall the silver blood at the first doorway. Her exact instructions remain unknown.",
    "The first chapter names a week of recovery and a ten-year interval. The ending rests on a synopsis. The gaps between the stories have no common measure.",
    "The preview supplies the two impacts, the introductions and Livira’s fall. Chapter order gives no clock shared by Anne and Livira.",
  ]);
  const tracks = [
    ["sign", "First signs", "A clue", "#88652e"], ["hand", "Possession", "Who takes hold?", "#246356"],
    ["tell", "Testimony", "Who knows?", "#8d3533"], ["pass", "Passage", "Who crosses?", "#584075"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const segments = [], eras = [], events = [], links = [], ticks = [], routes = [];
  function part(id, label, dates, tick, tour, note, rows) {
    const v = segments.length, t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: v < 2 });
    eras.push({ id, label, dates, t0, t1, segment: id });
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: tick, major: true });
    const stops = [];
    for (const [key, track, name, date, urls, text, kind = "milestone", role = "main"] of rows) {
      const readingOrder = events.length + 1;
      events.push({ id: key, track, name, date, kind, t: readingOrder - .5, era: id, segment: id, books: [titles[v]],
        major: true, readingOrder, narrativeRole: role, ...cite(urls, dates + " · " + date, text) });
      stops.push(name);
    }
    routes.push([{ name: tour, stops, note, refs: byBook[v].map((_, i) => i) }]);
  }
  part("door", "I · Two crossings", "First novel · guide", "The trainee search and its aftermath",
    "Livira", "Read from Livira’s fear of dismissal through two crossings to the closing disclosure about the Assistant.", [
      ["test", "tell", "Two days", "Trainee assignment", [guide], "Find the book or lose a member. Livira suspects she is the one at risk. The guide cannot establish a plan to expel her."],
      ["raven", "pass", "With the Raven", "First crossing", [guide, readers], "Readers recall silver blood here. The guide credits the Raven with getting Livira into the Exchange."],
      ["quarters", "sign", "Yamala’s quarters", "Search after the first crossing", [guide], "Livira’s search yields information on how an assistant’s blood opens a portal. The account gives us no exact wording.", "discovery"],
      ["alone", "pass", "Without a guide", "Return to the Exchange", [guide], "Livira can now find her way back without the Raven."],
      ["bodies", "hand", "Two new bodies", "Final retreat", [guide], "In the closing account Livira and Malar inhabit assistants. As the Assistant and the Soldier they have raised Evar’s family.", "revelation"],
    ]);
  part("dig", "II · The buried books", "Second novel", "The book, the breach and the portal",
    "Celcha and Evar", "The chapter names the punishment before it shows how the first book changed hands. Evar’s argument belongs to another period.", [
      ["lashes", "tell", "Ten lashes", "Chapter 1 · opening", [dig], "Celcha recalls the punishment assigned to her brother. We hear what it cost him before we see who picked up the book."],
      ["pages", "sign", "Pages in mud", "Chapter 1 · the first book", [dig], "The telling doubles back. Celcha prises apart the pages and holds the book up to the light.", "discovery", "recap"],
      ["snatch", "hand", "Hellet takes it", "Chapter 1 · the overseer", [dig], "The overseer rounds the corner just after Hellet takes the book. Celcha thinks her brother saw the danger. He denies knowing.", "milestone", "recap"],
      ["week", "tell", "A week to heal", "Chapter 1 · barracks", [dig], "Their father sews up Hellet’s wounds. By the end of the week Celcha realizes her brother is watching something she cannot see."],
      ["breach", "pass", "Ten years later", "Chapter 1 · beyond chamber 79", [dig], "Hellet breaks through a wall and Celcha holds up a lamp. Now it reveals rows of shelves. The first damaged book is a memory here.", "discovery"],
      ["belief", "tell", "Clovis objects", "Opening sibling argument", [argument], "Evar identifies their caregivers as Livira and Malar. Kerrol credits his sincerity. Clovis challenges what he says."],
      ["blood", "sign", "Three paths", "Final confrontation · synopsis", [close], "In the synopsis Hellet’s death opens three possibilities through his blood. Arpix remains a prisoner.", "divergence"],
    ]);
  part("aisles", "III · The uncounted", "Third novel · preview", "Hoffman’s Books and Livira’s fall",
    "Anne and Livira", "The order follows chapters 1 to 3. The scene changes from Anne’s shop to Livira inside the portal.", [
      ["noise", "sign", "A book falls", "Chapter 1 · just after noon", [shop], "The sound comes from among the shelves. Anne thought the shop was empty."],
      ["drops", "hand", "Anne drops hers", "Chapter 1 · at the till", [shop], "The book in Anne’s hands hits the floor a few seconds later."],
      ["bell", "pass", "The bell", "Chapter 1 · street door", [shop], "Another noise draws Anne out. The bell sounds and she sees a policeman at the door. It is Schmidt who threatens her. Muller belongs to an earlier memory."],
      ["glass", "sign", "The reflection", "Chapter 1 · window", [shop], "The tall stranger takes Schmidt aside. Anne turns toward the street and catches the second stranger in the glass.", "discovery"],
      ["exit", "pass", "Schmidt goes out", "Chapter 2 · the street", [shop], "The tall stranger guides Schmidt back to the door. The officer steps through and Anne shuts it."],
      ["names", "tell", "Yute and Kerrol", "Chapter 2 · introductions", [shop], "Anne has seen the pair without seeing them arrive. Yute names himself and the taller man, Kerrol.", "revelation"],
      ["fall", "pass", "Livira falls", "Chapter 3 · first paragraphs", [shop], "The next chapter returns to the portal opened by Hellet’s blood. Livira sees landscapes flash past before she lands near Yolanda. Even the world of arrival is uncertain.", "jump"],
    ]);
  function link(from, to, kind, label, note, certainty = "canonical") {
    const ends = [from, to].map(id => events.find(e => e.id === id));
    links.push({ from, to, kind, label, shortLabel: label, note, certainty,
      locator: ends.map(e => e.locator).join(" · "), books: unique(ends.flatMap(e => e.books)), refs: unique(ends.flatMap(e => e.refs)) });
  }
  link("quarters", "alone", "causal", "How to return", "The guide connects Livira’s discovery in Yamala’s rooms to her return without the Raven.");
  link("bodies", "belief", "foreshadow", "Caregivers", "The first ending becomes a contested claim among the siblings in the second novel.", "inferred");
  link("snatch", "lashes", "causal", "Caught holding it", "The account goes back to the instant the book changed hands to explain the punishment already announced.");
  link("noise", "drops", "causal", "Startled", "The first sound makes Anne drop her own book.");
  link("blood", "fall", "causal", "Hellet’s blood", "The second novel ends with the paths opening. Chapter 3 of the next takes us inside Livira’s fall.");
  const chronology = {
    basis: "The novels tell us who pays before we see who found the book. Read from the sentence against Hellet back to Celcha’s discovery, then on to the chamber he opens ten years later.",
    uncertainty: "Each step follows a passage. The first novel’s crossings and the second novel’s ending come from guides. Anne’s November afternoon gives no date for Livira’s landing.",
    travel: "Follow Hellet’s blood across the break between novels. Anne meets the visitors before the telling returns to Livira in the portal.",
    refs: sources.map((_, i) => i),
  };
  return view("-timeline", "When the witness knows",
    "Watch the testimony row for claims that a later passage tests. Celcha remembers Hellet’s punishment before she tells us whose hands first opened the book. The two breaks divide the novels. Spacing follows the telling alone.",
    { chart: "timeline", archetype: "chronicle", calendar: "Order of passages", cartouche: [310, 37], tracks,
      events, links, chronology, eras, annotations: [
        { at: [171, 370], width: 127, title: "Two visits",
          text: "The Raven helps Livira across. Only after she searches Yamala’s rooms can she go back on her own." },
        { at: [493, 738], width: 195, title: "The telling turns back",
          text: "We know about the lashes before we see Hellet take the book from his sister. Read back along the arrow." },
        { at: [1097, 364], width: 236, title: "A few seconds apart",
          text: "Anne hears a book fall deep among the shelves. She can account for the second impact. It was her own book." },
      ], axis: { ticks }, scale: { unit: "passage", xLeft: 155, xRight: 1360, breakGap: 20, segments } }, routes);
}

function family() {
  const { view, cite } = edition([[guide, wall], [dig, argument], [shop]], [
    "The chamber excerpt reports the disappearances. The guide names the five adopted siblings and identifies their caregivers at the end of the novel.",
    "Evar’s identification divides the siblings. His testimony stands apart from the family history Celcha recalls in chapter 1.",
    "Ruth is the mother of the grandfather who runs Hoffman’s Books. Anne calls the repairer her father. These passages leave his exact connection to her grandfather open.",
  ]);
  const houses = [
    { id: "family", name: "The chamber", color: teal },
    { id: "ganar", name: "Arthran", color: "#864226" },
    { id: "hoffman", name: "Hoffman’s Books", color: "#594873" },
  ];
  const nodes = [], edges = [];
  function branch(house, rows, left, right, w, gap, build) {
    const t = tree({ rows, left, right, gap });
    function person(id, row, name, epithet, evidence, more) {
      t.person(id, row, name, epithet, { w, h: 62, size: 18, house, major: true, solid: row === rows.length - 1,
        ...evidence, ...more });
    }
    function tie(from, to, kind, label, evidence, more) {
      t.link(from, to, kind, { label, pinLabel: true, note: evidence.locator + " · " + evidence.note, ...more });
    }
    build(person, tie);
    const chart = t.layout();
    if (chart.crossings.length) throw Error(chart.crossings.join(", "));
    const xs = chart.nodes.map(n => n.at[0]), dx = (left + right - Math.min(...xs) - Math.max(...xs)) / 2;
    nodes.push(...chart.nodes.map(n => ({ ...n, at: [n.at[0] + dx, n.at[1]] })));
    edges.push(...chart.edges);
  }
  const finale = note => cite([guide], "I · final retreat in the guide", note);
  const adopted = note => cite([guide, wall], "I · reading room history and the guide’s account of the household", note);
  const siblings = note => cite([guide, argument], "I · the household and II · opening argument about the Assistant", note);
  branch("family", [129, 262, 406], 44, 1356, 173, 91, (person, tie) => {
    person("livira", 0, "Livira", "The writer", finale("Her ghost takes up residence in an assistant. Evar comes to identify the woman he sought with the caregiver he knew."));
    person("malar", 0, "Malar", "The wounded man", finale("In the account of the retreat, Malar’s ghost inhabits another assistant."));
    person("assistant", 1, "The Assistant", "Raises the five", finale("Evar sees the Assistant destroyed. In the guide’s account Livira persists beyond the loss of that body."), { kind: "artifact" });
    person("soldier", 1, "The Soldier", "Raises the five", finale("The Soldier cares for the children alongside the Assistant. Evar will identify him as Malar."), { kind: "artifact" });
    person("mayland", 2, "Mayland", "One of the five", adopted("Five children vanish on separate occasions over generations. The guide counts Mayland among those raised together."));
    person("clovis", 2, "Clovis", "Challenges Evar", siblings("Clovis resists Evar’s identification of their caregivers. Her disagreement leaves the shared childhood intact."));
    person("evar", 2, "Evar", "Names the pair", siblings("Evar says Livira and Malar raised them. Trace the two diamonds up to the bodies the children knew, then follow the possession marks."));
    person("kerrol", 2, "Kerrol", "Believes Evar means it", siblings("Kerrol defends Evar’s sincerity. That tells us what he thinks about his brother’s honesty, without giving a second sighting of Livira."));
    person("starval", 2, "Starval", "One of the five", adopted("The guide counts Starval among the five. Nothing here assigns any of the children a particular place in the sequence of disappearances."));
    for (const [who, vessel] of [["livira", "assistant"], ["malar", "soldier"]]) {
      tie(who, vessel, "possession", "Inhabits", finale("The ghost occupies a mechanical body."), { layer: "overlay" });
      tie(vessel, "evar", "foster", "Raises", adopted("The two caregivers bring up Evar and the other four together."));
    }
    const order = ["mayland", "clovis", "evar", "kerrol", "starval"];
    order.slice(1).forEach((to, i) => tie(order[i], to, "kin", "Siblings",
      adopted("The five become siblings by adoption. Evar stands here between the two siblings who hear his claim.")));
  });
  const child = note => cite([dig], "II · chapter 1, recovery and the day of the breach", note);
  branch("ganar", [603, 781], 54, 599, 176, 132, (person, tie) => {
    person("ganar-father", 0, "Their father", "Stitches the wounds", child("He sews up Hellet’s wounds. Later Celcha wakes with her father’s morning words and remembers him through them."));
    person("celcha", 1, "Celcha", "Finds the book", child("She pries the pages apart. Her brother takes the book just before the overseer arrives. Celcha thinks he knew the danger."));
    person("hellet", 1, "Hellet", "Takes the book", child("He calls it bad timing. Years later Celcha is still thinking of the injured boy as she watches him attack the buried wall."));
    for (const to of ["celcha", "hellet"]) tie("ganar-father", to, "parent", "Father", child("Celcha remembers how differently their father seemed to love his two children."));
    tie("celcha", "hellet", "kin", "Siblings", child("Celcha stands close behind her younger brother when he returns to work, ready to catch him if he falls."));
  });
  const front = note => cite([shop], "III · chapter 1, first steps and the rear wall", note);
  const officer = note => cite([shop], "III · chapter 1, Schmidt’s questions", note);
  branch("hoffman", [539, 672, 807], 700, 1335, 187, 155, (person, tie) => {
    person("ruth", 0, "Ruth", "Owns the shop", front("Great-grandmother Ruth is still alive. The shop her son calls his library belongs to her."));
    person("grandfather", 1, "Grandfather", "Runs the shop", front("He leaves Anne to count customers. His crooked aisles give them privacy and make that tally hard to check."));
    person("repairer", 1, "Anne’s father", "Repaired rare books", cite([shop], "III · chapter 1, workshop and questions", "Anne remembers the single workshop door at the rear. Later she tells Schmidt that her father is dead."));
    person("anne", 2, "Anne Hoffman", "Watches the door", officer("She explains that her grandfather runs the shop and is away. The shop offers less protection than she hoped."));
    tie("ruth", "grandfather", "parent", "Mother", front("Ruth is his mother."));
    tie("grandfather", "anne", "ancestor", "Grandfather", officer("Anne names the man who runs the shop as her grandfather."));
    tie("repairer", "anne", "parent", "Father", officer("Anne tells Schmidt of his death."));
  });
  const text = (x, y, text, size = 22) => ({ at: [x, y], text, size, italic: true });
  const vignettes = [
    { name: "The five children", ...adopted("Disappearances over generations lead to one shared childhood."),
      marks: [text(238, 190, "Five children disappear", 26), text(238, 225, "over generations.", 26),
        text(1145, 190, "Two caregivers raise them", 26), text(1145, 225, "as one family.", 26)] },
    { name: "A brother’s explanation", ...child("Celcha sees fear. Hellet denies foreknowledge."),
      marks: [text(326, 865, "Bad luck, says Hellet. Celcha doubts it.")] },
    { name: "Two jobs", ...front("Anne’s grandfather gives her the count to keep."),
      marks: [text(1187, 541, "One owns the shop.", 21), text(1187, 574, "Another keeps it.", 21)] },
  ];
  return view("-kin", "Who raised the five?",
    "The five share a childhood after vanishing generations apart. Look above Evar to find the two figures who raised them. His account of who occupied those bodies divides his siblings. Below, two other families remember the work their fathers did.",
    { chart: "genealogy", cartouche: [700, 44], houses, nodes, edges, unions: [], vignettes,
      keyLabels: { possession: "inhabits" },
      bands: [
        { id: "chamber", label: "I · The adopted family", left: 40, right: 1360, top: 82, bottom: 459, kind: "house" },
        { id: "dig", label: "II · Arthran", left: 40, right: 618, top: 484, bottom: 891, kind: "house" },
        { id: "shop", label: "III · Hoffman’s Books", left: 643, right: 1360, top: 484, bottom: 891, kind: "house" },
      ] });
}

// The drop and the key distinguish seeing from knowing. The only book
// on the middle line changes hands. The buried room is deliberately
// disconnected. At the foot the sound stops short of either visitor.
function witnesses() {
  const { view, cite } = edition([[guide, readers], [dig], [shop]], [
    "Readers report the silver blood at the first doorway. The guide describes the search and the return. The key stands for knowledge. No wording of the instructions or plan to expel Livira is established.",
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
  const first = note => cite([guide], "I · trainee assignment and first crossing in the guide", note);
  const second = note => cite([guide], "I · Yamala’s quarters and return in the guide", note);
  label(882, 78, "I · How does Livira get back?", 45, "title");
  label(883, 125, "Seeing the blood comes before learning its use.", 26);
  card("raven", 183, 243, 244, "With the Raven", "teal", first(
    "The trainees have two days to find a book or lose one of their number. Livira fears for her place. The Raven helps her enter the Exchange."), 33);
  symbol("drop", "The first doorway", [414, 237], "M0 -56 C-9 -30 -34 -8 -34 11 C-34 57 34 57 34 11 C34 -8 9 -30 0 -56 Z", "blue",
    cite([readers], "I · readers comparing chapter 43 with the first portal",
      "Readers remember an assistant’s silver blood at this doorway. Their recollection cannot tell us how much Livira understood at the time."));
  label(414, 312, "Readers recall a drop.", 21);
  connect("raven", "drop", "Guided passage", "blue", cite([guide, readers], "I · first crossing and discussion of chapter 43",
    "The guide names Livira’s helper. Readers place an earlier sighting of the blood in the same episode."), { line: "dashed", arrow: "none" });
  card("rooms", 703, 243, 318, "Yamala’s quarters", "ink", second(
    "In the guide Livira learns here how an assistant’s blood can open a portal. The guide leaves out the exact words."), 34);
  symbol("learn", "Knowing what to do", [967, 243],
    "M-16 -9 C-28 -49 -80 -28 -80 0 C-80 32 -27 46 -16 9 H27 V28 H43 V9 H55 V20 H72 V-9 Z", "gold", second(
      "The key stands for what Livira learns by searching Yamala’s rooms. The next crossing shows what she can do with that knowledge."), "gold");
  add({ mark: "shape", points: arc(919, 243, 14, 14, 0, 360, 20), fill: "paper", tint: "gold", weight: 3 });
  connect("rooms", "learn", "What she learns", "gold", second("Livira learns the use of the blood in Yamala’s quarters."), { arrow: "none" });
  label(967, 312, "She learns how.", 21);
  card("return", 1211, 243, 233, "Livira alone", "teal", second(
    "The guide describes Livira returning to the Exchange independently. Her earlier crossing had a guide."), 34, "round");
  connect("learn", "return", "Another crossing", "teal", second("After searching the quarters Livira can go back unaided."));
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
  const title = "Missing Pages", sources = ["https://read.amazon.com/kp/embed?asin=B0DNZM5TL3"];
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
  text(700, 740, "A visitor at the counter", 22, "heading", "red");
  card(230, 807, "A purr", "teal", sight("purr", "200–215",
    "Wentworth springs onto the counter. Marie warns the stranger that the cat bites. A rumble she takes for machinery outside turns out to be Wentworth purring."));
  text(230, 873, "Marie had expected a bite.", 29);
  card(700, 807, "A nod", "red", sight("nod", "200–215",
    "The stranger greets Wentworth by name and seems to nod toward Sarah. Marie dismisses the idea. His knowledge of the cat is clearer than his view of her sister."));
  text(700, 873, "Is it meant for Sarah?", 29);
  card(1170, 807, "Into the aisles", "teal", sight("follow", "215–244",
    "The visitor introduces himself as Yute. A friend asked to meet him here, though he cannot say why. He heads into the aisles with Wentworth following."));
  text(1170, 873, "The cat follows Yute.", 29);
  const limits = "The Kindle sample ends in Overdue. Sarah’s key is imaginary. The passage leaves open whether Yute sees her.";
  return { id: companion + "-missing-pages", companion, title, name: "A key made of air", category: "Fantasy",
    author: "Mark Lawrence", sources, preview: [0, 0, 1400, 960],
    note: "In the opening of Overdue, Marie and Sarah disagree about what has caught Wentworth’s eye. Follow the broken arc of Sarah’s gesture and the solid arrow of the chase. At the counter, listen for a purr and watch for a much less certain greeting.",
    geography: { chart: "diagram", archetype: "board", cartouche: [216, 112], subtitle: "Overdue · Kindle sample", spec },
    books: [{ title, sources, limits, routes: [] }] };
}

for (const make of [land, timeline, family, witnesses, missingPages]) write(make());
