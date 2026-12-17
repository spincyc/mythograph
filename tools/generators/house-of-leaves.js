// node tools/generators/house-of-leaves.js [data/house-of-leaves[-testimony]]
// Two reports use a scale in sixteenths. The third has no stated precision.
// On p. 40 even the things at the two ends of the dimension line change.
const path = require("node:path");
const fs = require("node:fs");
const { shape, line, box, group, times, place, ring, dice, arch, smooth } = require("../kit/shapes");
const { bed, table, person, wheel, fire, tree } = require("../kit/figures");
const { writeJSON, writeSheet, weigh } = require("../kit/write");

const id = "house-of-leaves", title = "House of Leaves";
const common = { title, author: "Mark Z. Danielewski", companion: id, category: "Science fiction", preview: [0, 0, 1400, 960] };
const preview = n => "https://insight.randomhouse.com/fullpage.do?pContentType=JPG&pName=fullpage&pISBN=9780375420528&pPageID=" + n;
const belletto = "https://sites.lafayette.edu/belletts/files/2010/07/House-of-Leaves.pdf";
const pressman = "https://www.jessicapressman.com/wp-content/uploads/2012/07/Pressman-House-of-Leaves.pdf";
const roostma = "https://dspace.ut.ee/bitstreams/ba279d81-052d-4f1a-ace1-35abdf63b943/download#page=116";
const guide = "https://www.penguinrandomhouse.com/books/36526/house-of-leaves-by-mark-z-danielewski/9780375420528/readers-guide/";

function write({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, sheet);
  // The kit checks point pairs. Save the named positions after that check.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([key, at]) => [at, key]));
    for (const mark of Object.values(sheet.places.settlements)) mark.at = names.get(mark.at);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, bytes, "of", limit);
}

const red = "#9e3d2d", blue = "#285474", cream = "#f3e8cd", gold = "#d4a969", oak = "#986445";
const block = (x, y, w, h, tint, kind = "interior", hatch) => shape(box(x, y, w, h), kind, tint, hatch);
const caption = (x, y, size, kind = "chamber") => ({ at: [x, y], size, kind });
const cut = (x, y, w, h) => block(x, y, w, h, "#b4a184", "cutaway", "diagonal");

// Each strip magnifies half an inch. Sixteen divisions per inch on both.
const start = 235, step = 65, tick = n => start + n * step;
function rule(y, n, color) {
  const end = tick(8), x = tick(n);
  return [
    block(start - 12, y, end - start + 24, 49, "#ead1a0", "masonry"),
    block(start, y + 36, x - start, 13, color, "roof", "horizontal"),
    times(9, i => line([[tick(i), y], [tick(i), y + (i % 2 ? 15 : i % 4 ? 23 : 34)]], i % 2 ? 1.6 : 2.5)),
    shape([[x - 10, y - 16], [x + 10, y - 16], [x, y]], "roof", color),
    line([[x, y], [x, y + 49]], 4),
  ];
}

// A spine is drawn about its lower right corner, the pivot in the fall.
function volume(x, y, width, height, turn, tint, index) {
  return place(group(
    block(-width, -height, width, height, tint, ["roof", "masonry", "metal", "interior"][index % 4]),
    block(2 - width, 10 - height, width - 4, 14, cream, "glass"),
    [5 - height, 29 - height, -9, -5].map(d => line([[1 - width, d], [-1, d]], 0.95)),
    line([[3 - width, 14 - height], [-3, 14 - height]], 0.5, "wall", 1.8),
    line([[3 - width, 18 - height], [-3, 18 - height]], 0.5, "wall", 1.8),
  ), x, y, { turn });
}
const edge = 1110, plaster = 1308, gap = (edge + plaster) / 2;
const top = 320, floor = 816, pitch = 120;
const row = i => top + pitch * (i + 1);
function shelf() {
  const left = 853, random = dice(40), colors = [blue, "#8e8756", red, "#6a4439", gold, "#407369"];
  const books = times(4, r => {
    const falling = r === 1;
    let x = left + 13, i = 0;
    const spines = [];
    for (;;) {
      const width = Math.floor(random(13, 29));
      if (x + width > edge - (falling ? 133 : 3)) break;
      x += width;
      spines.push(volume(x, row(r), width, Math.floor(random(70, 102)), 0, colors[(r + i) % colors.length], i++));
    }
    return spines;
  });
  // A space on the second shelf for the novel Tom takes down. That shelf
  // must end in the open air. An upright there would stop the books.
  const tip = [[-100, 6], [-78, 12], [-56, 19], [-33, 28], [-8, 38]];
  return [
    cut(plaster, top - 61, 33, floor - top + 61),
    block(plaster, top - 61, 7, floor - top + 61, cream),
    cut(left - 8, floor, plaster - left + 41, 22),
    block(left, top, edge - left, floor - top, "#60503d", "foundation", "horizontal"),
    block(left, top, 12, floor - top, oak, "roof"),
    times(5, i => [
      block(left - 2, row(i - 1), edge - left + 2, 12, "#b37a4e", "masonry"),
      line([[left, row(i - 1) + 8], [edge, row(i - 1) + 8]], 1.2),
    ]),
    books, tip.map(([dx, tilt], i) => volume(edge + dx, row(1), 18, 92, tilt, colors[i], i)),
    volume(edge + 36, row(1) + 38, 23, 94, 62, red, 2),
    volume(edge + 96, row(1) + 78, 20, 81, 114, blue, 0),
    volume(edge + 152, floor - 72, 24, 97, -78, gold, 1),
    volume(edge + 36, floor, 21, 84, 90, red, 2),
    line([[edge, top - 10], [edge, top + 30]], 2.3),
    line([[edge, top + 9], [plaster, top + 9]], 2.7),
    [[edge, 1], [plaster, -1]].map(([x, s]) =>
      shape([[x, top + 9], [x + s * 19, top + 3], [x + s * 19, top + 15]], "roof", red)),
  ];
}

function meter(x, y) {
  return [
    block(x, y, 158, 88, blue, "roof"),
    block(x + 9, y + 9, 94, 70, "#bcc9ad", "glass"),
    [29, 50].map(d => line([[x + 28, y + d], [x + 84, y + d]], 8)),
    [22, 44, 66].map((d, i) => shape(ring(x + 129, y + d, 8), "metal", i ? gold : red)),
    block(x + 158, y + 34, 7, 20, red, "metal"),
    line([[x + 165, y + 44], [x + 280, y + 44]], 2.5, "cable"),
    cut(x + 280, y - 24, 17, 136),
  ];
}

// Introduction xviii. Tape placement is schematic, with no reading imported
// from the survey. Nail heads and close ticks belong only to this inset.
function room(x, y) {
  const w = 281, h = 138;
  function tape(u, v, len, turn) {
    return place(group(block(0, 0, len, 10, "#e1bd70", "metal"),
      times(Math.floor(len / 9), i => line([[i * 9 + 4, 0], [i * 9 + 4, i % 4 ? 3 : 6]], 0.8)),
      [4, len - 4].map(d => shape(ring(d, 6, 1.6), "roof", blue)),
    ), x + u, y + v, { turn });
  }
  return [
    cut(x - 12, y, 12, h), cut(x + w, y, 12, h), cut(x - 12, y + h, w + 24, 14),
    block(x, y, w, h, "#e8dbc2", "interior"),
    tape(8, 5, 265, 0), tape(20, 19, 102, 90), tape(268, 19, 102, 90),
    tape(35, 18, 205, 28), tape(240, 26, 205, 152), tape(6, h - 10, w - 12, 0),
  ];
}

// These sections follow the cuts in the Record. The upper and lower
// landings are common reference points, never a conversion from hours to feet.
const night = "#232736", slate = "#424b5b", pewter = "#929e9e", light = "#f8db83";
const mint = "#478378", plum = "#814055", pink = "#ed90a7";
const pane = (x, y, w, h, tint = night) => block(x, y, w, h, tint, "foundation");
const poly = (points, tint, kind = "interior") => shape(points, kind, tint);
const disc = (x, y, r, tint) => shape(ring(x, y, r), "metal", tint);
const actor = (x, y, tint, pose, options) => person(x, y, { scale: 2.45, tint, pose, ...options });

function camcorder(x, y, flip = false) {
  return place(group(
    block(-7, -4, 12, 8, pewter, "metal"), block(-5, -6, 4, 2, night),
    block(4, -3, 5, 6, slate, "metal"), block(8, -3, 2, 6, blue, "glass"),
    disc(-3, 0, 1.7, red), line([[-8, -4], [-10, -6]], 2),
  ), x, y, { flip });
}

function chair(x, y, occupied, turn = 0) {
  return place(group(
    block(-10, -28, 3, 22, pewter), block(-10, -13, 22, 4, slate),
    occupied && actor(0, -1, mint, "sit", { scale: 2.8, skin: "#975c36" }),
    block(9, -3, 8, 2, slate), line([[5, -12], [14, -3]], 1.6),
    wheel(-4, -11, 11, 12), disc(-4, -11, 2, gold), wheel(11, -3, 3, 6),
  ), x, y, { turn });
}

function house() {
  const locks = [red, "#ecbd38", mint, blue];
  return group(
    cut(44, 428, 285, 9), cut(44, 437, 9, 231), cut(53, 517, 276, 10),
    cut(320, 437, 9, 80), cut(53, 661, 278, 9),
    block(53, 437, 267, 80, "#e9d5af"), block(53, 527, 267, 134, "#d6c6b1"),
    bed(87, 517, { scale: 2.1, blanket: blue }), bed(284, 517, { scale: 1.9, blanket: mint, flip: true }),
    block(148, 437, 8, 80, oak), block(211, 437, 8, 80, oak),
    pane(156, 437, 55, 80), block(124, 459, 29, 58, "#f8efdb"),
    [462, 489].map(y => block(127, y, 23, 21, cream, "masonry")),
    disc(147, 488, 2.9, "#c2d9d9"),
    actor(171, 517, red, "run", { scale: 1.6 }), actor(196, 517, gold, "run", { scale: 1.9 }),
    actor(244, 517, plum, "stand", { flip: true, hat: "long" }),
    // Radio desk in the living room. A sample jar belongs on the shelf,
    // not in a reconstruction of the walls below.
    block(59, 580, 94, 4, oak), block(60, 584, 4, 20, oak),
    [65, 79, 93, 107].map((x, i) => [
      block(x, 566, 10, 14, "#abbfb7", "glass"), block(x, 564, 10, 3, slate),
      block(x + 1, 574 - i, 8, 5 + i, "#676463"),
    ]),
    table(103, 661, { scale: 2.3, w: 37 }),
    block(65, 619, 31, 21, slate), block(69, 622, 23, 13, "#abc1b6", "glass"),
    block(101, 624, 31, 16, pewter), disc(107, 632, 4, red),
    times(4, i => line([[115, 628 + i * 2.5], [128, 628 + i * 2.5]], 0.8)),
    line([[125, 624], [131, 594]], 1.4), place(chair(0, 0, true), 147, 661, { flip: true }),
    actor(208, 661, plum, "reach", { hat: "long" }),
    actor(259, 661, blue, "run"), actor(287, 661, red, "run", { scale: 1.7, flip: true }),
    block(308, 563, 22, 98, pewter, "metal"), block(313, 567, 13, 89, "#586172"),
    locks.map((tint, i) => [disc(319, 579 + 21 * i, 5, tint), line([[319, 579 + 21 * i], [319, 582 + 21 * i]], 1)]),
    block(315, 527, 15, 36, oak), camcorder(300, 547, true),
    line([[302, 543], [302, 534], [315, 534]], 2.3),
  );
}

function entries() {
  return group(
    // One visual comparison between two excursions. No compass axis.
    pane(352, 434, 307, 90, slate),
    poly([[352, 448], [402, 456], [402, 507], [352, 514]], "#1c2430"),
    poly([[402, 456], [528, 444], [528, 514], [402, 507]], night),
    poly([[528, 444], [604, 469], [604, 498], [528, 514]], "#505566"),
    pane(604, 469, 27, 29, night), pane(442, 465, 21, 46, "#111621"),
    arch(488, 456, 32, 54, { tint: "#151422" }),
    actor(386, 511, blue, "point"), camcorder(404, 479),
    poly([[401, 486], [479, 469], [479, 501]], "#c2a776", "glass"),
    disc(536, 514, 4, "#d48747"),
    line([[633, 481], [649, 481], [649, 457], [649, 500]], 2.4, "guide"),
    // The deepening section shows the approach to the stair. The flares
    // model the light available to the camera, not the chamber perimeter.
    pane(330, 562, 157, 99, night), pane(487, 552, 93, 109, slate),
    pane(580, 540, 106, 121, night), cut(330, 661, 356, 9),
    poly([[330, 562], [358, 575], [464, 575], [487, 562]], "#444754"),
    poly([[330, 660], [358, 649], [464, 649], [487, 660]], "#384355"),
    [448, 466].map(x => pane(x, 595, 11, 54, "#10111a")),
    [489, 578].map(x => block(x, 552, 5, 58, pewter, "metal")),
    [350, 376, 403].map((x, i) => [
      actor(x, 658, [red, gold, mint][i], "walk", { hat: "hood" }),
      block(x - 8, 629, 7, 15, oak), block(x + 6, 634, 9, 4, "#d5c7aa"),
    ]),
    poly([[417, 635], [464, 624], [464, 647], [417, 638]], light, "glass"),
    actor(511, 661, blue, "point"), fire(525, 629, { scale: 2.2, logs: false }),
    chair(552, 661, true), actor(616, 661, red, "stand"),
    [600, 640, 657].map(x => fire(x, 659, { scale: 2, logs: false })),
    line([[665, 646], [690, 621], [690, 451], [736, 451]], 1.7, "guide"),
  );
}

// Two turns in cutaway. On each half turn the front edge is stepped,
// the inner edge curves round the well. Keep the central hoist clear.
function spiralSection() {
  const cx = 822, y = 464;
  function flight(side, k) {
    const at = (i, r, dy = 0) => {
      const angle = Math.PI * (i / 20 + k);
      return [cx + side * (38 + r * 44) * (0.76 + 0.24 * Math.cos(angle)),
        y + (k * 20 + i) * 4.8 + r * 7 * Math.sin(angle) + dy];
    };
    return times(20, i => {
      const pts = [at(i, 0), at(i, 1), at(i + 1, 1, -3.4), at(i + 1, 0, -3.4)];
      return [
        poly([pts[3], pts[2], at(i + 1, 1), at(i + 1, 0)], "#626875", "masonry"),
        poly(pts, k === 0 ? "#b5b7af" : "#98a5a7"),
        i % 4 === 0 && line([pts[1], at(i, 1, -14)], 1.25),
      ];
    });
  }
  return group(
    pane(700, 427, 242, 242), cut(700, 455, 46, 9), cut(900, 455, 42, 9),
    [-1, 1].map(side => [flight(side, 0), flight(side, 1),
      line([[cx + side * 82, 450], [cx + side * 43, 546], [cx + side * 82, 642]], 1.7)]),
    // Tom in the rescue. The coin travels back down after the load reaches him.
    actor(917, 455, red, "reach", { flip: true }), block(823, 430, 77, 6, oak),
    block(894, 435, 6, 20, oak), disc(824, 438, 9, pewter), disc(824, 438, 3, gold),
    block(815, 442, 2, 106, "#e7bd78"), block(832, 440, 2, 209, "#e7bd78"),
    line([[816, 540], [789, 562], [843, 562], [816, 540]], 1.4),
    block(785, 561, 63, 6, oak, "roof"), actor(815, 561, gold, "lie", { scale: 2.8 }),
    [802, 828].map(x => block(x, 555, 4, 12, "#885433")),
    disc(865, 492, 5, gold), line([[865, 503], [865, 540]], 1.2, "guide"),
    pane(704, 537, 47, 49, "#565460"), block(704, 582, 47, 4, pewter),
    actor(731, 582, gold, "lie", { scale: 1.8 }), actor(715, 582, mint, "kneel", { scale: 1.9 }),
    camcorder(736, 567, true), cut(700, 656, 242, 13), actor(817, 656, blue, "reach"),
    times(4, i => shape(ring(836, 654 - i * 3, 12 - i, 2.2), "metal", "#be905b")),
  );
}

function collapse() {
  return group(
    // The walls squeeze the bed. The next cut uses Reston's interview.
    pane(966, 435, 385, 229),
    poly([[966, 435], [1060, 447], [1120, 464], [1195, 454], [1234, 497], [1351, 472],
      [1351, 528], [966, 528]], "#d1b890"),
    block(966, 526, 385, 9, oak, "cutaway"),
    place(bed(0, 0, { w: 28, scale: 2.7 }), 1157, 509, { turn: 24 }),
    block(1108, 465, 11, 62, oak, "masonry"),
    place(group(block(0, 0, 10, 48, oak)), 1214, 471, { turn: 30 }),
    actor(1016, 526, blue, "run", { flip: true }), actor(1041, 526, plum, "run", { flip: true, hat: "long" }),
    actor(1075, 526, gold, "run", { scale: 1.9, flip: true }),
    line([[1004, 439], [1014, 459], [1043, 446], [1071, 489]], 1.8),
    line([[1153, 460], [1142, 476], [1157, 486], [1137, 490]], 1.6),
    [1275, 1294, 1313].map((x, i) => place(group(
      block(-8, -8, 16, 16, oak), block(-5, -6, 10, 8, cream),
      disc(0, 0, 1.4, gold)), x, 508 - i * 6, { turn: 30 + i * 20 })),
    poly([[966, 535], [1158, 535], [1158, 657], [966, 572]], "#c7bda2"),
    poly([[966, 570], [1158, 655], [1158, 665], [966, 580]], oak),
    block(979, 531, 8, 46, oak), actor(1007, 585, mint, "cheer", { skin: "#975c36" }),
    chair(1093, 621, false, 43),
    // Keep the window and the missing kitchen floor on opposite sides of Tom.
    block(1180, 536, 162, 39, "#dbceb8"), block(1339, 535, 12, 128, "#d9cab0", "cutaway"),
    block(1301, 544, 38, 46, "#9bbabd", "glass"),
    block(1300, 565, 41, 5, oak), block(1317, 544, 3, 21, oak),
    block(1276, 590, 66, 8, oak), block(1297, 598, 42, 61, "#ae8255"),
    [605, 628].map(y => [block(1300, y, 35, 19, cream), disc(1317, y + 5, 2, oak)]),
    actor(1321, 590, blue, "kneel", { flip: true }),
    poly([[1167, 598], [1182, 597], [1206, 579], [1216, 590], [1191, 608], [1167, 611]], oak),
    actor(1236, 642, red, "spread", { turn: -15 }),
    [1192, 1215, 1262].map((x, i) => place(group(block(-6, 0, 12, 5, "#d6d7b6")),
      x, 626 + i * 8, { turn: 22 + i * 24 })),
  );
}

function bicycle(x, y) {
  return group(wheel(x - 19, y - 14, 14, 16), wheel(x + 23, y - 14, 14, 16),
    poly([[x - 19, y - 14], [x - 9, y - 31], [x, y - 14]], "#b08145", "metal"),
    line([[x - 10, y - 31], [x + 15, y - 31], [x, y - 14], [x - 10, y - 35]], 2.3),
    line([[x + 23, y - 14], [x + 12, y - 38], [x + 19, y - 38]], 2.3),
    actor(x - 8, y - 32, blue, "ride", { scale: 3.3 }), disc(x + 19, y - 32, 3, light),
    block(x - 67, y - 20, 28, 13, oak), wheel(x - 53, y - 6, 6, 8),
    line([[x - 39, y - 11], [x - 19, y - 14]], 1.3));
}

function lastFilm() {
  return group(
    pane(44, 763, 598, 124), poly([[44, 763], [229, 790], [328, 796], [328, 763]], slate),
    poly([[44, 886], [294, 875], [330, 879], [332, 887]], pewter),
    bicycle(133, 881), poly([[155, 847], [269, 822], [269, 867]], "#e7ce79", "glass"),
    [256, 280].map(x => block(x, 764, 4, 67, pewter)),
    times(7, i => block(260, 769 + i * 9, 20, 3, gold)),
    actor(272, 846, blue, "cheer", { scale: 2.1 }),
    // The frame gives way to a separate vignette, with no implied vertical.
    block(332, 763, 10, 124, pewter), block(405, 763, 10, 124, pewter),
    [773, 862].map(y => block(342, y, 63, 6, pewter)),
    actor(381, 861, blue, "spread", { turn: -22, scale: 3.3 }),
    poly([[457, 835], [531, 855], [602, 835], [602, 857], [531, 872], [457, 857]], red),
    [-1, 1].map(s => times(4, i => {
      const x = 531 + s * (62 - i);
      return poly([[531, 867 - 4 * i], [x, 851 - 5 * i], [x, 818 - 5 * i], [531, 837 - 4 * i]], cream);
    })),
    [-1, 1].map(s => times(7, i => line([[531 + 8 * s, 829 + 4 * i], [531 + s * (50 - (i % 3) * 4), 815 + 4 * i]], 0.7))),
    fire(584, 814, { scale: 5.6, logs: false }), fire(565, 820, { scale: 3.3, logs: false }),
    block(667, 763, 168, 124, "#dfcda4"), pane(754, 763, 194, 124),
    times(2, i => [
      block(676 + i * 36, 778, 28, 33, cream),
      pane(681 + i * 36, 784, 17 + i * 3, 18 + i * 4),
      block(685 + i * 36, 775, 8, 5, gold),
    ]),
    camcorder(683, 827), actor(706, 887, plum, "hold", { hat: "long", scale: 3.2 }),
    camcorder(716, 848), actor(789, 887, plum, "point", { hat: "long", scale: 2.9 }),
    poly([[805, 848], [906, 816], [906, 879]], "#eed591", "glass"),
    actor(890, 882, blue, "lie", { scale: 3.3 }),
    line([[955, 764], [955, 855]], 1.1, "guide"),
    poly([[962, 870], [1016, 867], [1071, 856], [1071, 885], [962, 885]], "#7f916b"),
    actor(994, 874, plum, "kneel", { hat: "long", scale: 3.1 }), disc(990, 840, 3, pink),
    actor(1024, 876, blue, "lie", { scale: 3.1, turn: 19 }),
    // The parade has left the shot. The road bends into woods under one lamp.
    pane(1091, 763, 260, 124, "#657387"),
    times(7, i => tree(1107 + i * 37, 853, { kind: "pine", h: 61 + i % 3 * 11, tint: "#35483c" })),
    block(1091, 844, 260, 42, "#667950"),
    poly([...smooth([[1308, 838], [1218, 851], [1237, 864], [1192, 885]], 6),
      ...smooth([[1249, 885], [1271, 863], [1242, 852], [1310, 841]], 6)], "#ccbfa5"),
    tree(1129, 880, { kind: "bare", h: 113, seed: 5 }),
    tree(1323, 886, { kind: "bare", h: 111, seed: 4 }),
    block(1176, 794, 5, 80, slate), block(1172, 869, 13, 7, night),
    line([[1178, 798], [1183, 790], [1190, 787], [1200, 787], [1204, 791]], 3),
    poly([[1193, 796], [1201, 790], [1208, 790], [1217, 796]], slate),
    disc(1205, 798, 3.5, "#c3b479"),
  );
}

// Each link opens the indexed passage in the same Pantheon edition.
// The anchor, not a search word in isolation, identifies the observation.
const page = (n, term) => "https://books.google.com/books?id=qGA_3RGqTkQC&pg=PA" + n + "&vq=" + term;
const remy = "https://motifs.pergola-publications.fr/index.php?id=477";
const emrich = "https://www.diva-portal.org/smash/get/diva2%3A1921759/FULLTEXT02.pdf#page=44";
const askin = "https://anglistik.kuwi.tu-dortmund.de/storages/islk-kuwi/r/Publikationen/poehlmann/rl.pdf#page=120";
const evans = "https://eprints.lancs.ac.uk/id/eprint/85508/1/2017evansphd.pdf#page=58";

function elevation() {
  const sources = [preview(20), pressman + "#page=5", belletto + "#page=7", page(39, "discrepancy"), roostma];
  function ref(url) {
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  }
  const at = (n, term) => ref(page(n, term));
  const anchors = {}, settlements = {};
  function stop(key, name, x, y, dx = 0, dy = 0, minZoom = 1) {
    anchors[key] = [x, y];
    settlements[name] = { at: anchors[key], major: minZoom === 1, offset: [dx, dy], kind: "illustrated", minZoom };
    return name;
  }
  const measure = n => 389 + n * 34;
  const firstY = 228, secondY = 301;
  const trial = stop("trial", "Will alone", measure(4), firstY, -164, 15);
  const repeat = stop("repeat", "Will and Tom", measure(5), secondY, -199, 15);
  const match = stop("match", "Reston’s meter", 834, 248, 0, -39);
  const tapes = stop("tapes", "Johnny’s room", 142, 263, 0, -54);
  const sx = x => Math.round(1058 + (x - 853) * 0.36);
  const sy = y => Math.round(177 + (y - top) * 0.36);
  const opening = stop("opening", "The gap", sx(gap), 219, 7, 13, 2);
  const shelfEnd = stop("shelf", "Audrie’s shelves", sx(edge), sy(row(1)), -9, -44, 2);
  const ground = stop("ground", "The floor", sx(edge + 96), sy(floor), -4, 21, 2);
  const fitting = stop("fitting", "Shelf fitting", 1062, 317, -9, 0, 2);
  const master = stop("master", "Main bedroom", 92, 489, 0, -26, 1.7);
  const closet = stop("closet", "New closet", 183, 470, 0, -15);
  const children = stop("children", "Children’s beds", 264, 484, 0, -21, 1.7);
  const radio = stop("radio", "Radio desk", 118, 620, 7, -23, 1.8);
  const living = stop("living", "Living room", 213, 598, 0, -34);
  const locks = stop("locks", "Steel door", 319, 617, -8, -14, 2);
  const hallway = stop("hall", "The hallway", 411, 622, 0, -28);
  const turn = stop("turn", "Left branch", 401, 491, 31, -39, 2);
  const archway = stop("arch", "The arch", 504, 473, -16, -23, 2);
  const coin = stop("penny", "Penny", 536, 514, -7, -13, 2);
  const fork = stop("fork", "T junction", 649, 481, -16, -18, 2);
  const ante = stop("ante", "Anteroom", 535, 612, 0, -25);
  const hall = stop("great", "Great Hall", 635, 610, 0, -35);
  const lip = stop("lip", "Upper landing", 750, 451, 17, -10, 2);
  const stair = stop("stair", "Long descent", 752, 566, -7, -22, 1.9);
  const bottom = stop("foot", "Stair foot", 784, 652, -6, -13, 1.8);
  const search = stop("pursuit", "Beyond the stair", 709, 651, 15, -47, 2);
  const refuge = stop("refuge", "Small room", 716, 566, -7, -23, 2);
  const hoist = stop("hoist", "Stretcher", 816, 564, 21, 23, 2);
  const signal = stop("signal", "Tom’s quarter", 865, 492, -8, -20, 2);
  const fall = stop("fall", "The slack", 835, 650, 60, -20, 2);
  const ceiling = stop("ceiling", "Bedroom ceiling", 1163, 470, 12, -18, 2);
  const frame = stop("frame", "Door frame", 1004, 524, 33, -46, 2);
  const chair = stop("chair", "Reston’s chair", 1093, 617, -7, -28, 2);
  const window = stop("window", "Kitchen window", 1315, 568, -9, -23, 2);
  const shaft = stop("shaft", "The shaft", 1235, 645, -16, -5, 1.8);
  const bike = stop("bike", "Bicycle", 133, 857, -4, -48, 2);
  const overhead = stop("stair-exit", "Overhead exit", 269, 791, -19, 0, 2);
  const rim = stop("rim", "Window frame", 372, 832, 16, -29, 2);
  const read = stop("read", "Burning pages", 555, 822, 16, -31, 2);
  const screen = stop("screen", "Hi 8", 715, 848, -8, -20, 2);
  const dark = stop("wall", "Vanished wall", 779, 832, 10, -25, 2);
  const light = stop("light", "Flashlight", 895, 867, -8, -44, 2);
  const lawn = stop("lawn", "Front lawn", 1004, 861, 0, -47, 1.8);
  const road = stop("road", "Empty road", 1244, 858, 0, -18, 2);
  function visit(key, place, label, locator, refs, note, item) {
    return { id: key, place, label, locator, refs, note,
      ...(item && { links: [{ label: item[1], hash: "#" + id + "-testimony?item=" + item[0] }] }) };
  }
  const routes = [], passages = [];
  function journey(name, time, note, visits, legs) {
    const stops = visits.map(v => v.place);
    routes.push({ name, time, note, major: true, refs: [...new Set(visits.flatMap(v => v.refs))], stops, visits });
    for (const [i, to] of stops.entries()) {
      if (!i) continue;
      const from = stops[i - 1], leg = legs[i - 1];
      passages.push({ from, to, names: [name], directed: true, ...(typeof leg === "string" ? { break: leg } : { via: leg }) });
    }
  }
  journey("The measurements", "Introduction and chapters IV–V",
    "Begin with Johnny’s precautions. Then compare the brothers’ two rulers, the borrowed meter and the space beside the books. Reston returns to a problem the laser seemed to have solved.", [
    visit("survey/tapes", tapes, "A precaution", "Introduction, p. xviii", [0],
      "Johnny nails measuring tapes to the walls and floor of his own room. The introduction gives no width to carry across to Ash Tree Lane.", ["scraps", "What Johnny takes home"]),
    visit("survey/first", trial, "Four sixteenths", "IV, p. 30 · exterior and interior sums", [1, at(30, "bedrooms"), at(30, "the+wall")],
      "Will gets 32 ft 9¾ in outside. The bedrooms, the new space and the walls total 32 ft 10 in. The plan agrees within an inch, too coarse to settle this quarter inch."),
    visit("survey/second", repeat, "Five sixteenths", "IV, p. 32 · Belletto p. 105", [2],
      "The brothers put the excess at 5/16 inch. Their result differs from Will’s by a single tick. The difference alone cannot establish that the house grew.", ["widths", "Who reports the widths?"]),
    visit("survey/match", match, "The widths agree", "IV, pp. 38–39 · Leica and the request for another trial", [at(38, "laser"), at(39, "laser"), 3],
      "Reston lends the brothers his Leica laser meter. Tom crosses his fingers as it fires. When the discrepancy seems to vanish, Will asks to repeat the trial. The narration gives no precise zero."),
    visit("survey/gap", opening, "At least a foot", "IV, p. 40 · last books over the edge", [4, at(40, "topple")],
      "When Tom takes a novel, books tumble into a gap of at least a foot. The two ends of this span are the shelf edge and the plaster. Neither ruler measures that distance.", ["fall", "How the books fall"]),
    visit("survey/return", closet, "The excess returns", "V, p. 55 · Reston’s visits after the fall", [at(55, "shelf"), at(55, "bedrooms")],
      "Reston checks the closet and the tools. On successive visits he again finds a greater dimension inside. The apparent match on page 39 cannot close the survey."),
  ], [
    "Johnny’s apartment and the house in the film have separate walls.",
    "A second witness joins the survey.",
    "The brothers borrow a different instrument.",
    "The shelf changes both endpoints of the comparison.",
    "Chapter V looks back over Reston’s later visits.",
  ]);
  journey("The falling books", "Chapter IV, pp. 33–40",
    "Karen and Audrie fit a shelf while Will and Tom seek help. The pair of builders get their own test when the last books fail to meet the wall.", [
    visit("books/build", fitting, "Two builders", "IV, pp. 33–34 · Audrie arrives from Washington", [at(33, "Audrie"), at(34, "Audrie")],
      "Karen’s friend Audrie McCullogh comes to help build the shelves. Their work gives the family a fixed edge for later comparison."),
    visit("books/shelf", shelfEnd, "A prop for the door", "IV, pp. 39–40 · the draft and the largest volume", [1, 3, at(40, "largest")],
      "The door drifts while Will wants another reading. Tom reaches for the biggest volume he can find. Removing one novel lets the rest tip into each other."),
    visit("books/floor", ground, "The wall fails", "IV, p. 40 · Karen screams", [4, at(40, "topple"), at(40, "plaster")],
      "On the earlier occasion the wall steadied the end of the row. Tom bends to recover the scattered books before Karen’s scream draws attention to the space."),
  ], ["Construction gives way to the later test.", [[sx(1160), sy(579)], [sx(1206), sy(648)], [sx(1223), sy(729)]]]);
  passages.at(-1).mode = "air";
  journey("Where the children play", "Chapters II, IV and V",
    "Two changes tempt a reader to draw one passage. The children can run through the upstairs closet. Their voices later lead the adults to the living room.", [
    visit("children/unpack", master, "A room in boxes", "II, p. 10 · first bedroom footage", [at(10, "bedrooms")],
      "The walls are bare. Lamps and suitcases still wait to be unpacked. This is the household Will begins recording before there is a spatial puzzle to film."),
    visit("children/door", closet, "A glass knob", "IV, p. 28 · cut from departure to return", [at(28, "entrance"), at(28, "door")],
      "The edit skips nearly a week. What looks like a white bedroom door opens into the nearly black space of a walk-in closet. The film offers no view of its construction."),
    visit("children/race", children, "Through the closet", "IV, pp. 32 and 39 · beds and play", [at(32, "Hillary"), at(39, "children")],
      "Where the adults find a paradox between the bedrooms, the children find another place to run. Tom, concerned about a possible disturbance near the beds, wants a level measurement."),
    visit("children/echo", living, "A larger echo", "V, p. 57 · voices of Chad and Daisy", [at(57, "room"), at(57, "Daisy")],
      "The children’s calls come back as distinct answers. Will runs from the study. The adults know of no room in the house long enough to account for that delay.", ["wall", "Which wall does the note name?"]),
    visit("children/rescue", hallway, "Both children", "V, pp. 57 and 60 · the threshold and the VHS comparison", [at(57, "threshold"), at(60, "hallway")],
      "Karen stops at the threshold. Will brings out one child in each arm. The account says the passage has already shortened and that the earlier VHS version lacked a reference for spotting the change."),
    visit("children/locks", locks, "Four keys", "V, p. 61 · the steel door", [at(61, "door"), at(61, "keys"), at(61, "threshold")],
      "Tom frames the opening in wood and hangs a steel-faced door with four locks. A cry now dies almost at once. The keys are red, yellow, green and blue."),
  ], ["The family leaves and returns across a cut in the film.", [[201, 491], [222, 493]],
    "The next opening is downstairs. No corridor has been established between the two openings.",
    [[261, 608], [309, 628], [364, 625]], "Tom later hangs the door across the opening."]);
  journey("Will’s penny", "Chapter V · Exploration A",
    "An unlocked door and a coin should help Will retrace his steps. The distances and even the shape of the opening change before he gets back.", [
    visit("penny/keys", locks, "The hidden keys", "V, p. 63 · after dinner", [at(63, "keys")],
      "Will recovers the keys from the bassinet in the foyer and shows his visitors the passage. Their retreat leaves him to investigate it himself."),
    visit("penny/turn", turn, "A turn to the left", "V, p. 64 · the flashlight sweep", [at(64, "corridor"), at(64, "room")],
      "Another corridor branches to the left, wider than the one Will has entered. The flashlight finds successive unlocked doors and rooms without windows."),
    visit("penny/arch", archway, "Losing the landmark", "V, p. 67 · the first growl", [at(67, "growl")],
      "Will turns at the sound, already wondering how he will get out. He can no longer see the arch that would let him retrace his steps."),
    visit("penny/mark", coin, "A marker too close", "V, pp. 67–68 · second growl", [at(67, "anywhere"), at(68, "doorway")],
      "The penny Will leaves behind turns up immediately where he expected another hundred feet. Now the doorway by the coin has the shape of the missing arch."),
    visit("penny/fork", fork, "Run or choose", "V, p. 68 · third growl", [at(68, "corridor")],
      "The narrowing passage ends in a T. Faced with a choice he cannot make by memory, Will runs when the next sound comes."),
    visit("penny/voice", living, "A way home by ear", "V, p. 68 · Daisy at the threshold", [at(68, "cries"), at(68, "lamps")],
      "A child’s cry draws Will to the right. He calls back and follows the answers until he sees a figure in the doorway. Back in the living room he hugs Daisy. Her voice succeeds where his coin failed."),
  ], ["The dinner demonstration and Will’s own visit are separate entries.", [[446, 492], [476, 480]],
    "Will finds his marker sooner than expected. No path of fixed length connects the two accounts.", [[559, 500], [599, 483]],
    "The calls establish direction without fixing a sequence of turns back to the living room."]);
  journey("Holloway, Jed and Wax", "Chapters VII–IX · Explorations 1–4",
    "Read the outward sections as successive visits. The fourth trip has a different ending for each explorer. The route follows Jed and Wax after they split from Holloway.", [
    visit("team/entry", hallway, "The equipped party", "VII, p. 84 · Exploration 1", [at(84, "Exploration")],
      "Holloway, Jed and Wax bring Hi 8 cameras, halogen lamps, spare batteries and a radio. Will, Tom and Reston can listen at home."),
    visit("team/anteroom", ante, "Across the Anteroom", "VII, p. 84 · living room replay and Appendix I.A, p. 539", [at(84, "hi+8"), at(539, "anteroom")],
      "In the replay, left turns lead to a corridor and another left into a huge space. The outline in Appendix I assigns the crossing of the Anteroom to this first trip."),
    visit("team/hall", hall, "Beyond the first chamber", "VII, p. 85 · Exploration 2", [at(85, "anteroom"), at(85, "Jed")],
      "The team passes through the Anteroom and gives the next chamber its name. Reston supplies jars for wall samples. The entire trip lasts more than eight hours."),
    visit("team/rim", lip, "The next departure", "VII, p. 86 · Exploration 3 and Appendix I.A, p. 539", [at(86, "staircase"), at(539, "anteroom")],
      "The third expedition reaches the Spiral Staircase. Its duration gives a different kind of reading from the tapes upstairs. Walking time says little about a changing height."),
    visit("team/flare", stair, "No bottom in sight", "VII, p. 86 · dropped flare", [at(86, "flare")],
      "After seven hours of descent a flare reveals no bottom by sight or sound. Jed estimates that the diameter has more than doubled. It takes over eleven hours to return."),
    visit("team/longer", bottom, "Another approach", "IX, pp. 118 and 122 · Exploration 4", [at(118, "stairway"), at(122, "staircase")],
      "The account of the fourth descent counts three nights in the dark. On their way back, the explorers find the staircase farther away than expected. The drawn shaft cannot give a common depth for the two trips."),
    visit("team/split", search, "The hunt breaks up", "IX, pp. 124–125 · away from the stair", [at(124, "Wax"), at(125, "Wax")],
      "Jed and Wax argue that getting farther from the stairs has brought them no closer to the growl. They wait for Holloway and finally go out calling for him."),
    visit("team/wound", stair, "Torn markers", "IX, pp. 126–127 · back on the stairs", [at(126, "Jed"), at(126, "Jacket"), at(127, "Jed")],
      "The neon trail markers have been shredded. Jed has supplies to dress Wax’s wound. Holloway admits shooting someone and refuses to go back."),
    visit("team/shelter", refuge, "A room off the flight", "IX, pp. 127–128 and 151 · Jed’s camera", [at(127, "flashlight"), at(128, "Jed"), at(151, "Jed")],
      "With Wax on his back Jed blinks his light and picks out a side passage. He speaks to the camcorder to explain what happened. One of the last clips shows them exhausted in a tiny room.", ["jed", "A camera in the refuge"]),
  ], [[[454, 626], [485, 622]], "The next expedition presses beyond the Anteroom.",
    "The third departure takes the explorers to the stairs.", [[737, 476], [761, 518], [776, 543]],
    "The party turns back. Only the fourth trip continues below.",
    [[754, 646], [728, 650]], [[736, 632], [745, 602]], [[739, 549], [715, 551]]]);
  journey("A rescue by sound", "Chapters VIII and X–XIII",
    "The knocking reaches the family long before the explorers do. Follow Will and Reston down, then use Tom’s return signals to read the shaft in the other direction.", [
    visit("rescue/base", radio, "The command post", "VIII, p. 97 · Reston at the radios", [at(97, "wheelchair"), at(97, "shelf")],
      "Reston wheels from radio to recorder to computer. At the edge of the expedition he can monitor a party walking through the Great Hall."),
    visit("rescue/knocks", living, "Three, three, three", "VIII, pp. 101–102 · SOS", [at(101, "the+wall"), at(101, "signals"), at(102, "shot")],
      "Three quick knocks, three slow, three quick. Tom listens at the wall. The edit repeats the pattern in its shot lengths, making a second signal out of the waiting itself."),
    visit("rescue/flare", ante, "A red flare", "X, p. 154 · Tom and Reston in the light", [at(154, "anteroom")],
      "A flare picks out Tom and the spokes of Reston’s chair. The light leaves most of the chamber beyond their reach."),
    visit("rescue/hall", hall, "Marking the crossing", "X, p. 155 · the Great Hall", [at(155, "Great+Hall"), at(155, "flare")],
      "The men mark their passage across a chamber Holloway estimated at almost a mile across. More flares still fail to bring its limits into view."),
    visit("rescue/chair", bottom, "Who goes on?", "X, pp. 160–161 · last step and the wheelchair", [at(160, "wheelchair"), at(161, "contact"), at(246, "spiral")],
      "Will retrieves the chair and supplies. Reston goes with him. Tom stays by the staircase to relay radio messages, a division of labor quite different from the one first proposed."),
    visit("rescue/find", refuge, "Contact with Jed", "X, pp. 192 and 210–211 · shots in a tiny room", [at(192, "contact"), at(210, "doorway"), at(211, "doorway")],
      "Jed’s relief at contact gives way to gunfire. Reston wheels to the doorway and fires back. The account offers no measured route from the foot of the stairs to the room."),
    visit("rescue/return", bottom, "The return load", "X, pp. 243–244 and XII, pp. 275–276 · stretcher", [at(243, "stretcher"), at(244, "stretcher"), at(275, "stairway"), at(276, "rescue")],
      "Tent poles and straps make a stretcher for Wax that can trail Reston’s chair. Will carries Jed’s body. Tom is nowhere to be seen when they reach the foot."),
    visit("rescue/tom", lip, "Tom’s answer", "XII, pp. 277–279 · the rope falls", [at(277, "rope"), at(279, "rope")],
      "Just as Will condemns his brother, a rope lands below. Tom has gone back to build a wooden gurney. Karen has fetched a pulley and extra rope."),
    visit("rescue/lift", hoist, "First Wax, then Jed", "XII, pp. 281–283 · two loads", [at(281, "rope"), at(282, "quarters"), at(283, "rope")],
      "The line around the banister limits how far a dropped load could fall. Wax goes up first. The men below must know when they can bring the stretcher down for Jed."),
    visit("rescue/coin", signal, "A quarter for a safe arrival", "XII, pp. 282–283 · the falling quarter", [at(282, "quarters"), at(283, "rope")],
      "The clatter of a coin below tells the men Wax has arrived above. Jed’s body goes next. The account can follow the rope gathering at their feet but has no footage of Tom at the rail."),
    visit("rescue/slack", fall, "The rope runs out", "XII, pp. 285–286 and 293 · Reston’s ascent", [at(285, "rope"), at(286, "rope"), at(293, "rope")],
      "The coils at Will’s feet disappear while Reston rises. By the time Reston reaches the top, the line is taut and the stair is still stretching. Will is left below."),
    visit("rescue/block", hallway, "A closed approach", "XIII, pp. 319–321 · the attempts to return", [at(319, "spiral"), at(320, "hallway"), at(321, "hallway")],
      "Reston’s camera catches Will’s light sinking. Now a search from home finds a passage ending at thirty feet. In Tom’s next report even ten feet is the limit."),
  ], [[[162, 602]], [[277, 627], [355, 627], [464, 629]], [[566, 614]],
    [[677, 614], [691, 458], [749, 455], [780, 553], [740, 623]],
    "The repeated corridors and doors defeat a continuous survey.",
    "The stretcher comes back by a route of unknown length.",
    "The narrative cuts to Tom’s preparations overhead.", [[781, 441], [815, 442], [815, 511]],
    "The viewpoint shifts from the load to the return signal.",
    "During Reston’s lift the remaining length of rope changes.",
    "The scene cuts from Will below to the search from the house."]);
  journey("Tom on the radio", "Chapters XI–XII · Tom’s Story",
    "Follow the voices on Tom’s tape. The receiver at the landing joins two separate conversations. Tom himself returns to the house to build the gurney.", [
    visit("relay/line", search, "A shred of neon", "XI, p. 253 · Will’s radio call", [at(253, "contact")],
      "Will tells Tom that the search party has found a fragment of another marker. They are laying a line and pressing on. Only the voice reaches Tom. The exact position of the sender remains unknown."),
    visit("relay/tent", lip, "Outside the tent", "XI, pp. 246 and 253 · radio placement", [at(246, "spiral"), at(253, "contact")],
      "The radio has to stand outside the tent to maintain contact. Tom can answer Will while waiting near the top of the stairs. From there he can also talk to Karen at home."),
    visit("relay/karen", radio, "Voices in the house", "XI, p. 255 · Day 1, 23:41", [at(255, "throws")],
      "Tom asks what sort of voices the children have heard. Karen distinguishes what Daisy cannot tell her from what Chad thinks he heard. The radio carries a report of a sound, several steps removed from its source."),
    visit("relay/shadows", lip, "Creatures in the tent", "XI, pp. 260–261 · the halogen lamp", [at(260, "halogen"), at(261, "halogen")],
      "Tom casts animal shapes on the tent wall. A click extinguishes this particular monster. That demonstration leaves the cause of the growl open."),
    visit("relay/wood", living, "A job at home", "XI, p. 269 and XII, p. 279 · Karen on the radio and the later account of the gurney", [at(269, "cries"), at(279, "rope")],
      "Karen tells Tom how much she hates being alone. The later account explains what Tom does when he leaves his post. He goes back to the living room for wood while Karen helps secure the other supplies."),
  ], ["Will’s voice travels by radio from an unlocated marker.", "Karen answers from the house on the radio.",
    "Tom’s own tape supplies the view from inside his tent.", "The account records Tom’s return without charting all the turns."]);
  journey("The evacuation", "Chapter XIII · the collapse",
    "The Record intercuts a closing bedroom, Reston’s account of a tilting floor and Will’s view into the kitchen. The lethal drop opens on the family side of the locks.", [
    visit("escape/pack", living, "Loading the car", "XIII, pp. 340–341 · packing in the storm", [at(340, "living+room"), at(341, "interview")],
      "Will has made it back. He carries footage through the living room while the family packs. Reston remembers an exhausted man still hauling supplies outside in a thunderstorm."),
    visit("escape/bed", ceiling, "The ceiling darkens", "XIII, p. 341 · bedroom collapse", [at(341, "bedroom")],
      "The bedroom ceiling changes color and descends. The walls crush the dresser and break the bed frame. Furniture now registers the closing distance more vividly than the instruments."),
    visit("escape/frame", frame, "A narrowing exit", "XIII, p. 342 · Reston’s interview", [at(342, "wheelchair"), at(342, "door")],
      "Reston describes the descending frame clipping Will’s shoulder and Karen’s head. The barrier over the hallway is still bolted in his account."),
    visit("escape/chair", chair, "Below the baseboard", "XIII, p. 343 · the slope", [at(343, "frame")],
      "Reston catches a door frame as his wheelchair rolls away. His estimate of a six or seven foot fall refers to the floor below the baseboard, a new local measure."),
    visit("escape/window", window, "Will at the kitchen window", "XIII, pp. 345–346 · Daisy’s rescue and the window", [ref(pressman + "#page=6"), at(346, "window")],
      "Tom’s effort to save Daisy leaves him inside. From the window Will sees his brother apparently standing still. Each forward step costs Tom two backward as the floor moves."),
    visit("escape/shaft", shaft, "The kitchen gives way", "XIII, p. 346 · the kitchen floor", [at(346, "kitchen"), at(346, "flashes"), at(346, "twins")],
      "Will climbs onto the counter. Where the linoleum was there is suddenly a shaft, and Tom falls without a sound of impact. No recorded connection leads from this drop to the Spiral Staircase."),
  ], ["The film moves upstairs.", [[1126, 485], [1088, 495], [1031, 503]],
    "Reston switches from the couple’s escape to his own.", "The sequence cuts to Will outside the window.",
    "The point of view changes from Will at the window to Tom on the floor."]);
  journey("Will’s last light", "Chapters XVII and XX · Exploration 5",
    "A bicycle gives Will speed, a book gives him light. His last expedition costs him both. A direction drawn on this strip indicates the order of views alone.", [
    visit("solo/letter", living, "The night before", "XVII, pp. 385–394 · Will’s letter", [at(388, "letter"), at(394, "letter"), ref(guide)],
      "The question of why Will goes back attracts competing answers. A letter addressed to Karen enters the argument. Its place here marks the return to the house, without locating where he wrote it."),
    visit("solo/ride", bike, "A vehicle in the corridor", "XX, pp. 425–426 · bicycle and moving ceiling", [at(425, "bike"), at(426, "corridor")],
      "Will can travel at nearly thirty miles an hour. The ceiling of the apparently endless passage drops as he rides. A speed reading alone will never yield the length of this corridor."),
    visit("solo/climb", overhead, "A step out of reach", "XX, pp. 436 and 438 · the handlebars", [at(436, "bike"), at(438, "bike")],
      "Will forces the bike down and cuts his thigh. To get out of the cramped space he puts the lights, batteries and book in his pockets, stands on the handlebars and pulls himself up."),
    visit("solo/window", rim, "No reliable down", "XX, pp. 464–465 · Evans p. 48 and the third flare", [ref(evans), at(465, "the+book")],
      "The window frame gives Will a last edge to consider. Beyond it the behavior of flares defeats any stable assignment of up and down. One hangs where he expected it to fall."),
    visit("solo/book", read, "Reading ahead of the flame", "XX, pp. 465–467 · matches and paper", [ref(pressman + "#page=6"), at(467, "the+book"), at(467, "match")],
      "The 736 pages of House of Leaves outlast the matches. Will lights the paper itself, trying to stay ahead of the fire as he reads. This book supplies light at the cost of a page at a time.", ["burn", "Compare the books"]),
  ], ["The account moves from speculation about his motives to footage of the trip.", [[217, 862], [267, 845]],
    "The climb and the window frame are separated by further changes of space.", "The frame gives way to space without a reliable vertical."]);
  journey("Karen’s return", "Chapters XV, XVIII and XXII–XXIII",
    "Karen has already made a film of her own when the camera catches her facing the wrong way. Compare what the lens sees with her later interview. End with Will’s last shot.", [
    visit("return/portrait", screen, "An editor in her own right", "XV, pp. 367–368 · the last shot of Karen’s portrait", [at(367, "backyard"), at(368, "shot"), at(368, "stretch")],
      "Karen cuts from family memories to Will’s wider career and closes with his prizewinning photograph. The commentary sets Charlie Parker against the growl. The screen stands for her work with footage. The location of her edit remains open."),
    visit("return/wall", dark, "What the camera misses", "XVIII, p. 417 and XXII, p. 522 · the interrupted sentence", [ref(remy)],
      "The fixed camera sees Karen and the wall with the children’s pictures, but misses the Hi 8 display. The wall disappears behind her. Three intervening chapters delay the news that the tape is blank.", ["blank", "Two fields of view"]),
    visit("return/light", light, "She switches off the light", "XXII, pp. 522–524 · Karen’s interview", [ref(remy), at(524, "cradled")],
      "Karen goes into the opening and reaches Will. She later explains that his eyes hurt. Switching off the flashlight lets her hold him in the dark, leaving no illuminated route out."),
    visit("return/lawn", lawn, "Air before sight", "XXII, pp. 523–524 · front lawn and interview", [ref(emrich), at(524, "dissolved")],
      "The two appear on the lawn. Asked how she got him outside, Karen speaks of dissolution. She corrects herself about seeing the change. What she remembers first is warm air on her face.", ["rescue", "Karen revises her answer"]),
    visit("return/road", road, "After the parade", "XXIII, pp. 526–528 · Vermont and the final shot", [at(526, "Vermont"), ref(askin)],
      "In Vermont Will has lost a hand and wears an eye patch. He lets the parade pass the camera. Its place in the frame goes to a road curving into the woods. The last street lamp flickers out.", ["end", "Who closes the Record?"]),
  ], ["The portrait gives way to Karen reviewing another tape.", [[834, 837], [868, 856]],
    "The interview supplies no walking route from the darkness to the lawn.", "The closing scene is in Vermont."]);
  return { ...common, id, name: "Rulers and books", sources, anchors,
    note: "A quarter inch can be checked twice. Can a stair be descended twice? Read down from the rulers to the well, then across the last film strip. Each cutaway follows a particular account. Johnny’s room sits outside the house described by Zampanò.",
    geography: { chart: "elevation", allEstimated: true, horizon: 958, cartouche: [190, 50], scale: { label: "Only the two rulers share a scale" } },
    scene: group(
      [146, 383, 715].map(y => line([[41, y], [1354, y]], 1.45)),
      [249, 700, 977].map(x => line([[x, 157], [x, 369]], 0.8)),
      place(group(room(0, 0)), 53, 224, { scale: 0.63 }),
      [firstY, secondY].map((y, i) => place(group(rule(0, i + 4, i ? red : blue)),
        measure(0) - start * 34 / step, y, { scale: 34 / step })),
      line([[measure(4), firstY + 26], [measure(4), secondY - 3]], 1.3, "guide"),
      place(group(meter(0, 0)), 737, 226, { scale: 0.67 }),
      place(group(shelf()), 1058 - 853 * 0.36, 177 - top * 0.36, { scale: 0.36 }),
      house(), entries(), spiralSection(), collapse(), lastFilm(),
    ),
    places: { settlements, titles: {
      "Ash Tree Lane · The Navidson Record": caption(851, 63, 18, "tier"),
      "How far is it back?": caption(851, 118, 48),
      "Introduction · xviii": caption(144, 177, 15, "tier"),
      "The tapes stay here": caption(145, 350, 18),
      "Inside width minus outside width": caption(474, 176, 17, "polity"),
      "¼ inch": caption(measure(4), 210, 21, "river"),
      "5/16 inch": caption(measure(5), 283, 21, "warning"),
      "0": caption(measure(0), 352, 18),
      "½": caption(measure(8), 352, 18),
      "Each tick marks 1/16 inch": caption(527, 352, 16),
      "Chapter IV · 39": caption(838, 176, 16, "tier"),
      "The widths agree": caption(838, 327, 20, "polity"),
      "By page 55 they differ again": caption(840, 355, 15),
      "At least a foot": caption(sx(gap), 166, 17, "warning"),
      "Shelf end": caption(1292, 257, 17), "to plaster": caption(1292, 280, 17),
      "Tom lifts a novel": caption(1295, 335, 16),
      "IV–V · Two openings": caption(186, 413, 17, "polity"),
      "V · Will marks the way": caption(502, 413, 17, "polity"),
      "VII–XII · The spiral": caption(821, 413, 17, "polity"),
      "XIII · The evacuation": caption(1157, 413, 17, "polity"),
      "Four locks for the hall below": caption(185, 696, 17),
      "Holloway’s team enters · Will follows": caption(506, 696, 16),
      "A coin falls as the load rises": caption(822, 696, 16),
      "The kitchen floor gives way under Tom": caption(1158, 696, 17),
      "XX · Will travels alone": caption(343, 747, 18, "polity"),
      "XVIII & XXII · Karen crosses": caption(868, 747, 17, "polity"),
      "XXIII · Vermont": caption(1218, 747, 17, "polity"),
      "A bicycle becomes a step": caption(178, 918, 17),
      "Pages become light": caption(489, 918, 17),
      "The interview leaves the way out unknown": caption(868, 918, 17),
      "One lamp goes out": caption(1220, 918, 17),
    }, details: {
      "One tick apart": { at: [measure(4), 267], minZoom: 2, offset: [-15, 0] },
      "A novel removed": { at: [sx(957), sy(522)], minZoom: 2, offset: [-15, -14] },
      "Plaster": { at: [sx(plaster), sy(499)], minZoom: 1.8, offset: [-13, 2] },
    }, regions: {
      "The two surveys": [256, 150, 443, 225], "The books fall": [979, 150, 382, 225],
      "The tapes": [37, 150, 210, 225], "The laser meter": [703, 150, 270, 225],
      "The upstairs closet": [39, 398, 300, 136], "The locked passage": [42, 522, 451, 175],
      "The penny and the arch": [344, 397, 325, 140], "Through the chambers": [322, 535, 373, 160],
      "The changing stair": [690, 392, 262, 310], "The family escapes": [955, 392, 405, 310],
      "The last exploration": [37, 720, 615, 207], "Karen’s search": [659, 720, 421, 207],
      "The last frame": [1082, 720, 281, 207],
    } },
    passages, books: [{ title, sources, routes,
      limits: "The chapter and page locators refer to Pantheon’s House of Leaves. Linked passages include the publisher preview, Google Books excerpts and passages reproduced in criticism. Clothes, sight lines, furniture positions and turns of the stair are illustrative. The central section combines two views into the winding stair to show the hoist. The room sections combine successive views. The drawn direction of a route gives reading order within each view. Cuts mark changes of occasion, speaker or geometry. The diagram separates the purported film from the people editing its account." }],
  };
}
write(elevation());

// The arrows track handling within a document. The two copies share a
// title but there is no demonstrated descent from one copy to the other.
function testimony() {
  const sources = [preview(5), preview(9), preview(19), preview(20), belletto + "#page=4",
    guide, belletto + "#page=7", roostma, pressman + "#page=6",
    page(57, "doorway"), page(128, "Jed"), page(283, "rope"), remy, page(514, "band"),
    askin, page(524, "cradled"), page(524, "dissolved"), page(586, "Whalestoe"), page(588, "Whalestoe"),
    page(643, "Whalestoe"), page(539, "Holloway+Tape"), page(111, "resurrect"), page(709, "Yggdrasil"),
    page(670, "DNE"), page(504, "closet"), page(337, "prop"), page(338, "sound")];
  const propositions = [
    { id: "credits", key: "edition", label: "Whose words?", evidence: "primary", locator: "Title leaf and foreword, vii · Index, p. 670 · Yggdrasil, p. 709", refs: [0, 1, 23, 22],
      summary: "The title credits Zampanò and Johnny. The foreword adds the Editors. The index gives “collapse” page references but marks “collector” DNE. The final poem gives us roots holding up the sky. Neither page adds a signature to the Record." },
    { id: "existence", key: "documentary", label: "Was there a film?", evidence: "disputed", locator: "Introduction, xix–xx and pp. 6–7", refs: [4, 6],
      summary: "Johnny denies the film exists. On pages 6–7 Zampanò describes its public reception." },
    { id: "sight", key: "camera", label: "What left the frame?", evidence: "primary",
      locator: "IX, p. 128 · XII, p. 283 · XVIII, p. 417 · XXII, pp. 522–524", refs: [10, 11, 12, 15, 16],
      summary: "Jed addresses a lens to preserve an explanation. Tom makes a rescue without recording his reaction. A camera trained on Karen sees a wall change behind her. Her own account reaches a point where she has to tell us how the air felt." },
    { id: "title", key: "books", label: "The same copy?", evidence: "disputed", locator: "XX, p. 465 and XXI, p. 513", refs: [8],
      summary: "Will burns pages in the dark. In Flagstaff a musician hands Johnny a book with the same title. A shared title cannot tell us how a book travelled." },
    { id: "names", key: "letters", label: "Whose names?", evidence: "disputed", locator: "Appendix II.E, pp. 586, 588 and 643", refs: [17, 18, 19],
      summary: "The Editors relay a warning about names. A mother writing to her son and a notice from the institution share the same section. Which voice makes each claim, and how far can an address establish identity?" },
  ];
  const carriers = [
    { id: "foreword", contentKey: "edition", label: "The foreword", medium: "signed by the Editors", locator: "p. vii", refs: [1], evidence: "primary",
      note: "The Editors say a private first edition lacked chapter XXI, appendices II and III and the index. Their account belongs to the fiction." },
    { id: "papers", contentKey: "edition", label: "Zampanò’s papers", medium: "scattered fragments", locator: "Introduction, xvii–xviii", refs: [2, 3], evidence: "primary",
      note: "Johnny recalls ink on the margins of an envelope and even on a stamp. Some folds have erased whole passages." },
    { id: "text", contentKey: "edition", label: "Johnny’s typescript", medium: "commentary with notes", locator: "Introduction, xvii and p. 12", refs: [4], evidence: "secondary",
      note: "Belletto describes how Johnny arranges and types the papers. On page 12 he admits changing a word." },
    { id: "film", contentKey: "documentary", label: "The Navidson Record", medium: "purported film", locator: "Introduction, xix–xx and pp. 6–7", refs: [4, 6], evidence: "disputed",
      note: "Johnny says his search turned up no film. Zampanò writes as if thousands of people had seen it." },
    { id: "footage", contentKey: "camera", label: "Camera accounts", medium: "field tapes and fixed lens", evidence: "primary",
      locator: "IX, p. 128 · XII, p. 283 · XIII, pp. 337–338 · XVIII, p. 417", refs: [10, 11, 12, 25, 26],
      note: "Jed addresses his camera. Holloway sets one up across the room. A sound on the tape leaves Zampanò debating whether a creature or the changing space made it. At the stair there is no recording of Tom’s face to compare." },
    { id: "interview", contentKey: "camera", label: "Karen’s interview", medium: "questions and replies", evidence: "primary",
      locator: "XXII, p. 524 · holding Will in the dark", refs: [15, 16],
      note: "An interviewer asks how Karen got Will out. She first reaches for a description of seeing and then remembers that her eyes were shut. Her account of touching him and feeling air supplies information a camera could hardly register." },
    { id: "dark", contentKey: "books", label: "Will’s book", medium: "pages in the dark", locator: "XX, p. 465", refs: [8], evidence: "secondary",
      note: "Pressman quotes the title of the book Will burns for light. He is reading House of Leaves." },
    { id: "band", contentKey: "books", label: "The band’s copy", medium: "book in Flagstaff", locator: "XXI, pp. 513–514", refs: [8, 13], evidence: "secondary",
      note: "The copy Johnny encounters credits Zampanò and names Johnny as annotator. Johnny says he hands it back without telling the band who he is. How did the musicians come by it?" },
    { id: "packet", contentKey: "letters", label: "Whalestoe letters", medium: "family and institution", evidence: "primary",
      locator: "XXI, p. 504 · Appendix II.E, pp. 586, 588 and 643", refs: [17, 18, 19, 24],
      note: "The Editors pass on a warning from Johnny about changed names. The family letters and the institution’s report follow the journal passage in which Johnny recognizes his mother’s room by the empty closet and the remains of a bed." },
  ];
  const witnesses = [
    { id: "editors", name: "The Editors", locator: "Foreword, vii · p. 4 · Appendix II.E, p. 586", refs: [1, 5, 17],
      note: "The Editors describe a predecessor on page vii. According to the publisher’s guide, they also say they have never met Johnny in person. They can still attribute a request about the printed names to him. An editorial credit cannot establish a meeting." },
    { id: "johnny", name: "Johnny Truant", locator: "Title leaf, xvii–xviii and pp. 12, 111", refs: [0, 2, 3, 4, 5, 21],
      note: "The title credits Johnny’s introduction and notes. His find already bears marks of revision. When he reconstructs the canceled Minotaur material, he discloses an editorial choice quite different from inserting a word into dialogue." },
    { id: "leeder", name: "Jed Leeder", locator: "IX, p. 128 · new room", refs: [10],
      note: "With Wax moved to another room, Jed speaks directly to the camera. He can choose what to say about Holloway. Whether anyone recovers or credits the explanation is a different question." },
    { id: "zampano", name: "Zampanò", locator: "Title leaf and pp. 6–7", refs: [0, 6],
      note: "The title page names Zampanò as author. His claim about the film’s audience rests on his own account." },
    { id: "karen", name: "Karen Green", locator: "XVIII, p. 417 · XXII, pp. 522–524", refs: [12, 15, 16],
      note: "Karen can see the display hidden from the fixed lens. We learn what it shows only when the narrative resumes three chapters later. Her later interview distinguishes the flashlight that hurts Will’s eyes from the darkness in which she can hold him." },
    { id: "will", name: "Will Navidson", locator: "IV, pp. 32 and 40 and XX, p. 465", refs: [6, 7, 8],
      note: "Will measures a house in the purported film. Much later its darkness forces him to burn the pages he is reading." },
    { id: "mother", name: "Johnny’s mother", locator: "Appendix II.E, p. 588 · November 7, 1982", refs: [18],
      note: "She writes to Johnny from Whalestoe, asking him how he likes his new home. The intimacy of the questions does not establish that he answered them. The note about changes of name belongs to the Editors." },
  ];
  const actions = [];
  function add(key, label, actor, kind, carrier, evidence, transmission, locator, refs, claim, output) {
    actions.push({ id: key, label, order: actions.length + 1, actor, kind, carrier, evidence, transmission, locator, refs, claim, output });
  }
  add("omit", "Omitted chapter", "The Editors", "compose", "foreword", "primary", "direct", "Foreword, vii", [1],
    "The Editors say chapter XXI, both later appendices and the index were missing from a private edition.");
  add("scraps", "Paper scraps", "Johnny Truant", "carry", "papers", "primary", "dispatch", "Introduction, xvii–xviii", [2, 3],
    "Johnny takes the fragments he found in Zampanò’s apartment home.");
  add("hours", "Seven hours", "Johnny Truant", "read", "papers", "primary", "direct", "Introduction, xviii", [3],
    "Johnny loses track of time while reading. One evening he looks up to find that seven hours have passed.");
  add("deny", "Johnny’s search", "Johnny Truant", "report", "film", "secondary", "direct", "Introduction, xix–xx · Belletto p. 103", [4, 5],
    "Johnny says he searched for The Navidson Record and denies that the film exists.");
  add("public", "A public audience", "Zampanò", "report", "film", "disputed", "hearsay", "pp. 6–7 · Belletto p. 107", [6],
    "Zampanò claims a vast audience for the very film Johnny cannot find.");
  add("heater", "One added word", "Johnny Truant", "transcribe", "papers", "secondary", "copy", "p. 12 · Belletto p. 102", [4],
    "Johnny admits adding “water” before “heater” after losing hot water at home.", "text");
  add("widths", "Two excess widths", "Zampanò", "report", "text", "secondary", "hearsay", "IV, p. 32 · Belletto p. 105", [6],
    "In the commentary, the brothers’ 5/16 inch replaces Will’s ¼ inch.");
  add("fall", "Books fall", "Zampanò", "report", "text", "secondary", "hearsay", "IV, p. 40 · Roostma pp. 115–116", [7],
    "Tom removes a novel. The falling books reveal at least a foot between the shelf and the wall.");
  add("wall", "A wall changes sides", "Johnny Truant", "report", "text", "disputed", "direct", "V, p. 57 · note on p. 4", [9],
    "Johnny recalls the north wall on page 4. He leaves a mistake and a meaningful shift open as rival explanations.");
  add("restore", "Restoring the Minotaur", "Johnny Truant", "transcribe", "papers", "primary", "copy", "IX, p. 111 · canceled passages", [5, 21],
    "Johnny says he tries to restore passages about the Minotaur. Their presence in print records an editorial decision.", "text");
  add("jed", "A message for the camera", "Jed Leeder", "report", "footage", "primary", "hearsay", "IX, p. 128 · after the shooting", [10],
    "After moving Wax, Jed speaks into the camcorder to leave an account of Holloway’s actions.");
  add("unseen", "No view of Tom", "Zampanò", "report", "footage", "inferred", "hearsay", "XII, p. 283 · second lift", [11],
    "Tom has no Hi 8 running as he lifts Jed over the rail. Zampanò invites us to imagine his reaction.");
  add("screen", "Beyond the fixed lens", "Zampanò", "report", "footage", "secondary", "hearsay", "XVIII, p. 417 · Remy, note 18", [12],
    "The fixed camera sees Karen’s face and a wall disappearing behind her. Its angle hides the screen she is watching.");
  add("burn", "Will reads", "Will Navidson", "read", "dark", "secondary", "hearsay", "XX, p. 465 · Pressman pp. 112–113", [8],
    "The film account has Will reading House of Leaves by the light of its burning pages.");
  add("credit", "Johnny’s credit", "Johnny Truant", "receive", "band", "secondary", "direct", "XXI, p. 513 · Pressman p. 113", [8],
    "In Flagstaff the musicians hand Johnny a copy of House of Leaves that names him as annotator.");
  add("child", "The last journal story", "Johnny Truant", "report", "text", "secondary", "hearsay", "XXI, pp. 518–521 · Askin p. 112", [5, 14],
    "Johnny closes with the death of a newborn, told in the third person. The account leaves the child’s identity open.");
  add("blank", "A delayed answer", "Zampanò", "report", "footage", "secondary", "hearsay", "XXII, p. 522 · Remy, note 20", [12],
    "The sentence left open on page 417 resolves. Karen sees a blank tape and turns to face the opening.");
  add("rescue", "Air on her face", "Karen Green", "report", "interview", "primary", "direct", "XXII, p. 524 · the way out", [15, 16],
    "Karen turns off the light to spare Will’s eyes. She corrects her first answer about seeing the change to feeling warm air.");
  add("end", "The last shot", "Will Navidson", "compose", "film", "secondary", "hearsay", "XXIII, p. 528 · Askin p. 112", [14],
    "Will lets the parade pass. An empty road fills the shot until a street lamp goes out. Zampanò’s account of the film ends here.");
  add("address", "Writing to Johnny", "Johnny’s mother", "compose", "packet", "primary", "direct", "Appendix II.E, p. 588 · November 7, 1982", [18],
    "A mother asks whether her son is happy in a new home. An address on a letter offers no proof of his answer.");
  const attributions = [
    { id: "byline", carrier: "papers", speaker: "Title leaf", label: "Two credits", status: "attested", locator: "Inner title", refs: [0],
      note: "Zampanò gets the byline. Johnny gets the introduction and notes." },
    { id: "addition", carrier: "text", speaker: "Johnny", label: "A change to the heater", status: "attested", locator: "p. 12", refs: [4],
      note: "Johnny adds “water” before “heater”. His admission stops there." },
    { id: "audience", carrier: "film", speaker: "Zampanò", label: "Can Johnny find it?", status: "disputed", locator: "xix–xx and pp. 6–7", refs: [4, 6],
      note: "Zampanò describes an audience for a film Johnny says he cannot find." },
    { id: "transfer", carrier: "band", speaker: "Johnny", label: "A missing journey", status: "disputed", locator: "pp. 465 and 513", refs: [8],
      note: "The titles agree. No one traces a copy from Will to the musicians." },
    { id: "outline", carrier: "film", speaker: "Appendix I.A", label: "Cut from the release", status: "attested", locator: "Appendix I.A, p. 539", refs: [20],
      note: "The outline marks What Some Have Thought as absent from the final release." },
    { id: "notice-source", carrier: "packet", speaker: "The institute", label: "Another signature", status: "attested", locator: "Appendix II.E, p. 643", refs: [19],
      note: "A notice cites a doctor and coroner on the cause of death. The mother did not write it." },
  ];
  const name = "Who changed the record?";
  return { ...common, id: id + "-testimony", name, sources,
    note: "A word appears in the heater dialogue and a wall changes sides. Follow Johnny’s admissions, then compare three missing views in the Record. Jed can speak to a lens. Tom’s reaction goes unfilmed. The camera facing Karen cannot show her screen. The book and letters raise a different question about what a printed name can prove.",
    books: [{ title, sources, routes: [], limits: "Read from left to right in the order of disclosure. Direct access concerns what a person claims to say or handle. A primary citation locates the words in a Pantheon excerpt, even when the words report something at second hand. A secondary citation identifies a passage via the named critic. Neither establishes the film’s existence. The journal ends before Zampanò finishes the film. The volume continues past both voices, through the Whalestoe packet, an index marking some terms DNE and a final poem about a tree whose roots hold the sky." }],
    geography: {
      chart: "diagram", archetype: "testimony", kicker: "House of Leaves · Mark Z. Danielewski",
      subtitle: "Words, camera angles and changed names", edition: "Pantheon · ISBN 9780375420528",
      spec: { title: name, work: title, propositions, carriers, actions, witnesses, attributions,
        colophon: "Reading order only. The double line follows Johnny’s transcription. No line carries Will’s book to Flagstaff." },
      dynamic: {
        defaultMode: "all", clickAction: "trace",
        modes: [{ id: "all", label: "All" }, { id: "firsthand-only", label: "Direct" },
          { id: "disputed-highlight", label: "Reports" }, { id: "channel-trace", label: "Writing" }],
        lenses: [{ id: "all", label: "Everyone" }, ...witnesses.map(w => ({ id: w.id, label: w.name, group: "People" })),
          ...carriers.map(c => ({ id: c.id, label: c.label, group: "Documents" }))],
        scrubber: { kind: "stage", label: "Steps", min: 0, max: actions.length - 1, step: 1, playable: true,
          nullable: true, nullLabel: "All passages", stops: actions.map(({ id, label }, value) => ({ id, value, label })) },
      },
    },
  };
}
write(testimony());
