// node tools/generators/elder-race.js [data/elder-race-VIEW]
// Separate cross-sections, a sequence of disclosures and a comparison of speakers.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const { person } = require("../kit/figures");
const { box, ring, shape, line, group, times } = K;

const groupId = "elder-race";
const novels = ["Elder Race", "Engines of Reason"];
const shared = { companion: groupId, title: novels[0], author: "Adrian Tchaikovsky",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const sample = "https://bingebooks.com/book/elder-race";
const excerpt = "https://us.macmillan.com/books/9781250388308/enginesofreason/";
const publisher = "https://us.macmillan.com/books/9781250768711/elderrace/";
const review = "https://www.eyrie.org/~eagle/reviews/books/1-250-76871-3.html";
const author = "https://adriantchaikovsky.com/stand-alone-novellas.html";
const ascent = "https://samples.overdrive.com/?crid=e96ed0ed-409a-44c0-8f76-56048bf18c8c&.epub-sample.overdrive.com";
const cast = "https://samples.overdrive.com/?crid=991edb8f-c9d2-4d1f-a762-149a8f4f60df&.epub-sample.overdrive.com";
const spanish = "https://redkeybooks.com/linaje-ancestral/";
const uk = "https://www.panmacmillan.com/authors/adrian-tchaikovsky/engines-of-reason/9781035071302";
const elder = "https://books.google.com/books?id=JY4OEAAAQBAJ";
const engines = "https://books.google.com/books?id=u8-fEQAAQBAJ";
const sources = [sample, excerpt, publisher, ascent, spanish, cast, author, uk, elder, engines];
const library = [[sample, publisher, ascent, spanish, author, elder], [excerpt, cast, author, uk, engines]];
const limits = [
  "BingeBooks stops at the door. Tor’s library sample includes the test and Nyr’s awakening. Later chapters use indexed passages from Tor’s e-book and Linaje ancestral, translated by Jesús Jiménez Cañadas (Red Key Books, 2023), checked in an unofficial transcription. The Red Key link identifies the edition. Chapter numbers count the speaker headings, including the paired account as one chapter.",
  "Tor’s sample includes the cast, Argument, Sendra and Nyr. The classroom has no stated time relative to the chamber. Later episodes use indexed passages from Tor’s e-book through the final chapter, Everyone. PT numbers identify Google Books pages. Chapter numbers count speaker headings after the Argument. Gaps between passages leave the journeys and the origins of the voices incomplete.",
];
function book(i, sources, routes = []) {
  return { title: novels[i], limits: limits[i], sources, routes };
}
function publish(sheet) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...shared, ...sheet });
  if (sheet.anchors) {
    // The kit measures numerical points. Restore anchor references after its checks.
    const { anchors, places } = sheet;
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([name, spot]) => {
      const key = Object.keys(anchors).find(k => anchors[k] === spot.at);
      assert.ok(key, name);
      return [name, { ...spot, at: key }];
    }));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), { ...places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}

const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
const dawn = "Lynesse · The scene breaks between making camp and setting out at dawn.";
const descent = "Sendra · The scene breaks at the rim. It resumes below with the door already withdrawn.";
const { fire, tree, chair, table, boat, rock } = require("../kit/figures");
const { rough, ground, smooth, ribbon, arc, place, shade } = K;
const foot = 29, top = 270, left = 1025, right = left + 4 * foot, base = top + 10 * foot;
const red = "#ac493a", blue = "#3e6268", gold = "#cd9245", sea = "#46837b";
const lyn = (x, y, scale, options) => person(x, y, { scale, dress: "cloak", tint: red, ...options });
const esha = (x, y, scale, options) => person(x, y, { scale, tint: sea, hat: "hair", hair: "#c4a46a", skin: "#dae0c4", ...options });
const nyr = (x, y, scale, options) => person(x, y, { scale: scale * 1.18, tint: blue, hat: "horns", ...options });

// Each landscape is a section along a route. Heights reset at the rules.
function section(profile, floor, seed, tint = "#c6ac81") {
  const surface = rough(profile, { seed, amp: 2.8, levels: 2, closed: false });
  const beds = [0.22, 0.49, 0.71].map((d, i) => {
    const layer = profile.map(([x, y]) => [x, y + (floor - y) * d]);
    return ground(rough(layer, { seed: seed + i, amp: 6, levels: 2, closed: false }), floor,
      { kind: "interior", tint: shade(tint, [0.92, 1.06, 0.84][i]), hatch: null });
  });
  return group(ground(surface, floor, { tint, hatch: null }), beds,
    K.hachures(surface, { length: 8, gap: 6, seed }));
}

// Ring wings, a battered shell and folding legs. The return to the clearing
// costs the mining machine one leg. Damage persists on the flight home.
function worker(x, y, scale, broken = false, turn = 0) {
  function wing(x, y, angle) {
    return place(group(
      shape(ring(0, 0, 31, 14, 28), "metal", "#526468"),
      shape(ring(0, 0, 26, 10.5, 28), "metal", "#b5c9c5"),
      shape(ring(0, 0, 23, 8.5, 26), "interior", "#eedeba"),
      line(arc(0, 0, 28, 12, -142, -20, 14), 0.7)), x, y, { turn: angle });
  }
  const legs = [-18, -5, 9, 20].map((p, i) => {
    const side = i < 2 ? -1 : 1;
    const knee = [p + side * 15, i % 2 ? 16 : 13], tip = [p + side * (i % 2 ? 10 : 21), 28 + i % 2 * 4];
    return group(shape(ribbon([[p, 1], knee], 5, 3), "metal", blue),
      shape(ring(...knee, 3.1, 3.1, 8), "metal", gold),
      !(broken && i === 1) && shape(ribbon([knee, tip], 3.8, 0.5), "metal", "#3f5256"));
  });
  return place(group(wing(-36, -21, 18), wing(34, -21, -23), legs,
    shape(ring(0, 0, 29, 14, 24), "metal", "#435054"),
    shape(arc(0, 1, 28, 16, 172, 369, 20), "metal", "#93a5a0"),
    shape(arc(-2, -4, 19, 9, 192, 315, 13), "glass", "#d0dbcc"),
    times(4, i => line(arc(-17 + 11 * i, -2, 5, 10, -69, 58, 6), 0.7)),
    shape(ring(23, 3, 9, 8, 12), "metal", "#38494b"),
    shape(ring(25, 2, 4, 4, 10), "glass", "#dda44e"),
    times(5, i => place(shape([[0, 0], [4, -2], [10, 3], [6, 2]], "glass", "#c9ddd7"),
      27 + Math.cos(K.rad(i * 25)) * 5, 3 + i * 2, { turn: i * 12 })),
    broken && line([[-18, -5], [-13, 0], [-12, -2], [-5, 5]], 1.5)), x, y, { scale, turn });
}

function capsule(x, y) {
  return group(
    shape([[x - 58, y], [x + 59, y], [x + 47, y + 16], [x - 45, y + 16]], "metal", blue),
    shape(arc(x, y, 57, 31, 180, 360, 32), "glass", "#abcac3"),
    nyr(x + 4, y - 7, 3.3, { pose: "lie" }),
    line(arc(x, y, 50, 26, 194, 255, 10), 1.5),
    line([[x - 47, y + 8], [x + 45, y + 8]], 1.1, "rail"));
}

function mountain() {
  const peaks = rough([[16, 230], [88, 163], [130, 186], [206, 106], [265, 146], [323, 118]],
    { amp: 10, seed: 26, closed: false });
  const ridge = rough([[547, 142], [609, 113], [669, 177], [782, 81], [847, 139]],
    { amp: 12, seed: 7, closed: false });
  return group(
    [peaks, ridge].map(chain => group(ground(chain, 336, { hatch: null, tint: "#b4c0ba", kind: "interior" }),
      K.hachures(chain, { length: 26, gap: 9 }))),
    section([[16, 297], [75, 291], [101, 267], [166, 255], [234, 206], [300, 206], [366, 213],
      [550, 213], [586, 223], [663, 253], [732, 264], [775, 278], [847, 295]], 336, 16),
    fire(57, 292, { scale: 3.6 }),
    esha(116, 264, 3.6, { pose: "hold" }), lyn(163, 255, 3.8, { flip: true, pose: "hold" }),
    [8, 13, 18].map(r => line(arc(152, 201, r, r, 155, 208, 6), 1.4)),
    // The exterior is plain stone. Slice it away to show two times inside.
    shape(box(242, 16, 321, 193), "foundation", "#96aba4"),
    shape(box(242, 16, 19, 190), "interior", "#688480"),
    shape(ring(311, 173, 34, 33, 40), "metal", "#43515a"),
    line(arc(311, 171, 38, 38, 118, 237, 22), 1.7),
    shape(ring(353, 169, 5, 5, 13), "interior", "#303841"),
    shape(box(363, 21, 185, 89), "cutaway", "#e2d7ba"),
    shape(box(363, 119, 185, 85), "cutaway", "#dfcda7"),
    shape(box(330, 184, 35, 20), "interior", "#dfcda7"),
    shape(box(523, 110, 16, 83), "metal", "#768a84", "horizontal"),
    capsule(450, 88),
    lyn(390, 204, 3.1, { pose: "reach" }), esha(372, 204, 2.9), nyr(474, 204, 3.5, { flip: true, pose: "hold" }),
    worker(696, 132, 1.18, false, 9),
    lyn(645, 246, 3.7, { pose: "strike", hold: "sword" }), nyr(608, 232, 3.6, { pose: "point" }),
    esha(772, 277, 3.6, { pose: "walk" }), fire(814, 286, { scale: 4.3 }),
    rock(591, 232, { w: 30 }), rock(830, 294, { w: 23 }));
}

function palisade(x, y, w, h, burnt = false) {
  const rnd = K.dice(x), count = Math.round(w / 9), pitch = w / count;
  return group(times(count, i => {
    const a = x + i * pitch, b = y - h + rnd(-3, 3) + (burnt && i > count / 2 ? rnd(14, 46) : 0);
    return group(shape([[a, y], [a + 1, b], [a + 4, b - 5], [a + pitch, b], [a + pitch, y]],
      "roof", shade(burnt ? "#574a41" : "#ab7750", rnd(0.88, 1.11))),
      line([[a + 3, b + 3], [a + rnd(2, 5), y - 2]], 0.5, "wall", 1.7));
  }), shape(box(x, y - 12, w, 5), "roof", burnt ? "#50433a" : "#755339"));
}

function westernRoad() {
  const banks = [[16, 525], [90, 529], [132, 571], [240, 583], [274, 540], [345, 517],
    [386, 483], [425, 488], [470, 525], [542, 539], [592, 536], [615, 519], [691, 519],
    [747, 540], [822, 540], [847, 549]];
  return group(
    K.water(90, 548, 184, 65, { tint: "#8eafb0", waves: 6, swell: 3 }),
    [266, 305, 336, 401, 464, 511, 576, 615, 714, 760, 829].map((x, i) =>
      tree(x, K.heightAt(banks, x), { seed: i + 4, h: 88 + i % 3 * 14, tint: i > 7 ? "#8b8065" : "#879776" })),
    section(banks, 613, 7),
    K.skyline(16, 465, 83, { depth: 59, low: 17, high: 34, tint: "#aa8d71" }),
    shape(box(29, 454, 60, 70), "cutaway", "#eedab6"), nyr(44, 523, 2.8),
    person(72, 523, { scale: 2.8, flip: true, pose: "reach", tint: "#8f5736" }),
    shape(box(100, 532, 43, 6), "roof", "#815637"),
    [108, 133].map(x => shape(box(x, 538, 5, 20), "roof", "#6a523d")),
    lyn(113, 532, 3.1, { pose: "point" }),
    boat(194, 545, { scale: 1.85, w: 65, crew: 3 }),
    esha(151, 539, 2, { pose: "sit" }), nyr(178, 539, 2.1, { pose: "sit" }),
    lyn(209, 539, 2, { pose: "sit" }),
    // The hill outside Watacha has to accommodate the displaced.
    times(3, i => {
      const x = 290 + i * 26, y = K.heightAt(banks, x);
      return group(shape([[x - 14, y + 3], [x - 5, y - 23], [x + 10, y - 26], [x + 18, y - 4]], "roof", "#e8c593"),
        shape([[x - 11, y], [x - 5, y - 19], [x + 2, y - 1]], "interior", "#7d5d4a"));
    }),
    palisade(358, 489, 74, 40), shape(box(445, 510, 34, 15), "roof", "#825d42"),
    lyn(455, 510, 3, { pose: "spread" }), person(484, 528, { scale: 2.8, pose: "hold", flip: true }),
    // Fused animals coil up from the ground. The number of segments is symbolic.
    K.spiral(552, 502, 34, { arms: 1, turns: 2.2, squash: 1.1 }).map(points => group(
      shape(ribbon(smooth(points, 4), 12, 8), "interior", "#72594e"),
      points.map(([x, y], i) => group(
        shape(ring(x, y, 6, 4, 10), "interior", i % 2 ? "#b28a62" : "#966854"),
        line([[x - 2, y - 2], [x - 6, y - 7], [x - 4, y - 11]], 1.1))))),
    palisade(608, 520, 79, 63, true),
    shape([[645, 520], [675, 486], [682, 491], [652, 521]], "roof", "#493d34"),
    tree(686, 521, { kind: "bare", h: 84 }),
    // Nyr extends the field around Esha while the parasites are removed.
    shape(ring(789, 502, 55, 52, 36), "glass", "#a2c3ae"),
    line(arc(789, 502, 60, 57, 156, 379, 32), 1.6),
    nyr(756, 539, 3.9, { pose: "kneel" }), esha(787, 539, 3.7, { pose: "sit", flip: true }),
    lyn(821, 539, 3.3, { pose: "reach", flip: true }));
}

function arch(x, floor) {
  // The arch is made of knotted tissue. Only the outline can be measured by
  // the drone. Use the distorted bands inside as a sign for its failed image.
  const profile = arc(x, floor, 78, 149, -180, 0, 40);
  return group(
    shape(profile, "interior", "#393040"),
    K.spiral(x, floor - 63, 60, { turns: 1.1, arms: 3, squash: 1 }).map(points =>
      shape(ribbon(smooth(points, 5), 1.5, 9), "interior", "#715365")),
    [-1, 1].map((s, i) => {
      const path = profile.map(([a, b], j) => [a + s * Math.sin(j) * 7, b + s * Math.cos(j) * 7]);
      return group(shape(ribbon(smooth(path, 4), 15, 10), "interior", i ? "#9c5645" : "#704038"),
        times(12, j => {
          const k = 2 + 3 * j + i, [a, b] = path[k], ang = K.rad(-180 + 4.5 * k);
          const distal = [a + 23 * Math.cos(ang), b + (19 + j % 3 * 3) * Math.sin(ang)];
          return group(shape(ribbon([[a, b], [a + 7 * Math.cos(ang), b + 4 * Math.sin(ang)], distal], 5, 0.6),
            "interior", "#793d38"), shape(ring(a, b, 4, 5, 11), "interior", "#2a292b"));
        }));
    }));
}
function farbourand() {
  const land = [[16, 855], [75, 858], [134, 878], [238, 854], [303, 870], [485, 870],
    [542, 853], [642, 860], [681, 847], [750, 838], [847, 838]];
  return group(
    [55, 97, 172, 215, 290, 518, 557].map((x, i) => tree(x, K.heightAt(land, x), {
      h: [123, 106, 134, 150, 106, 121, 96][i], tint: i > 1 ? "#99775e" : "#69816a", seed: 12 + i })),
    section(land, 942, 59, "#b59971"),
    worker(106, 741, 0.85, true, -9),
    nyr(88, 861, 3.2, { pose: "point" }),
    [153, 193, 229, 263].map((x, i) => {
      const y = K.heightAt(land, x);
      const branch = smooth([[x, y], [x - 9, y - 26], [x + 8, y - 48], [x - 9, y - 78], [x + 17, y - 119]], 6);
      return group(shape(ribbon(branch, 11, 1), "interior", "#975941"),
        times(5, j => {
          const [a, b] = branch[j * 4 + 2];
          return group(shape(ring(a, b, 4, 4, 8), "interior", "#362f36"),
            line([[a, b + 3], [a - 7, b - 2], [a - 10 - i, b - 8]], 1.3));
        }));
    }),
    esha(278, 864, 3.1, { pose: "sit" }), person(307, 868, { scale: 3.1, pose: "sit", flip: true, tint: "#745845" }),
    arch(419, 870),
    lyn(391, 870, 4.2, { pose: "hold", hold: "sword" }), nyr(440, 870, 4.1, { pose: "spread", flip: true }),
    shape(ring(418, 863, 4, 5, 13), "metal", gold),
    worker(628, 769, 1.11, true, -7), lyn(601, 748, 3.2, { pose: "sit" }),
    nyr(642, 751, 2.65, { pose: "lie" }),
    [0, 10, 21].map((dy, i) => line(arc(598, 846, 84, 71 - dy, 201, 248, 9), 1.2 + i * 0.3)),
    K.skyline(699, 772, 148, { depth: 66, low: 16, high: 46, seed: 4 }),
    shape(box(724, 773, 98, 64), "cutaway", "#e7d8b0"),
    lyn(736, 837, 2.9, { pose: "hold" }), esha(758, 837, 2.7),
    chair(804, 837, { flip: true, scale: 3.2 }),
    person(803, 837, { pose: "sit", dress: "robe", hat: "crown", flip: true, tint: "#744758", scale: 3.5 }));
}

function shaft() {
  const rnd = K.dice(19);
  const lower = top + foot, ledge = right + 13, floor = 579;
  const upper = [[right, top], [1384, top], [1384, 387], [right, 387]];
  const face = [[869, top], [left, top], [left, base], [1384, base], [1384, floor], [869, floor]];
  const roots = (x, w, side) => group(
    shape(box(x, top, w, foot), "interior", "#99825e", "diagonal"),
    times(20, i => {
      const a = x + w * (i + 0.5) / 20;
      return line([[a, top - 1], [a + rnd(-3, 3), top + 12], [a + rnd(-5, 5), rnd(top + 14, lower - 2)]], 0.9);
    }),
    times(4, i => {
      const a = side > 0 ? left : right, y = top + 3 + 7 * i;
      return line([[a, y], [a + side * rnd(4, 8), y + 1], [a + side * rnd(8, 16), y + rnd(4, 10)]], 1.1);
    }));
  // The six folded forms are emblems. Nothing here measures their spacing.
  function shell(x, y) {
    return group(shape(ring(x, y, 21, 14, 18), "metal", "#939e9a"),
      shape(arc(x, y + 3, 18, 14, 162, 345, 12), "glass", "#c3ccbe"),
      shape(ring(x + 13, y + 2, 4, 4, 10), "interior", "#282934"),
      times(3, i => {
        const a = x - 21 + i * 6;
        return group(shape(ribbon([[a, y], [a + 4, y + 12], [a + 12, y + 15]], 3, 1.4), "metal", "#5e6863"),
          shape([[x + 17, y + i * 3], [x + 24, y - 9 + i * 6], [x + 25, y - 2 + i * 6]], "metal", "#394748"));
      }));
  }
  const scale = 9.65;
  return group(
    shape(box(869, 83, 515, 98), "interior", "#8b8986"),
    roughMoor(), palisade(876, 158, 100, 32),
    shape(box(922, 114, 43, 44), "roof", "#7a533d"),
    shape([[913, 115], [943, 94], [973, 115]], "roof", "#553e38"),
    [890, 913, 935, 957, 978].map((x, i) => fire(x, 150, { scale: 5 + i % 3, logs: false })),
    person(1082, 168, { pose: "run", scale: 3.4, tint: red }), person(1109, 170, { pose: "run", scale: 3.7, tint: blue }),
    person(1190, 166, { pose: "lie", scale: 2.9 }), person(1234, 169, { pose: "kneel", flip: true, scale: 3.4, tint: blue }),
    person(1290, 162, { pose: "sit", scale: 3.4, tint: red }),
    person(1345, 155, { pose: "walk", scale: 3.1, tint: "#524336" }),
    ground(smooth([[869, 252], [905, 229], [948, 233], [992, 266], [left, top]], 9), top + 1, { tint: "#788767" }),
    ground(smooth([[right, top], [1203, 263], [1262, 227], [1310, 228], [1384, 264]], 9), top + 1, { tint: "#788767" }),
    shape(face, "foundation", "#bfab88"), shape(upper, "foundation", "#bfab88"),
    shape(box(left, top, right - left, base - top), "interior", "#8aa39d"),
    shape(box(ledge, 387, 1384 - ledge, base - 387), "interior", "#d7cba4"),
    roots(869, left - 869, 1), roots(right, 1384 - right, -1),
    times(11, i => line([[left - 18, top + i * foot], [left - (i % 5 ? 7 : 0), top + i * foot]], i % 5 ? 1 : 2)),
    line([[left - 18, top], [left - 18, base]], 1.5),
    line([[left, top - 13], [left, top - 22], [right, top - 22], [right, top - 13]], 1.2),
    line([[left + 25, base - 25], [left + 25, top + 56]], 3.1, "cable"),
    line([[left + 17, top + 64], [left + 25, top + 53], [left + 33, top + 64]], 2),
    shape(box(right, 387, ledge - right, base - 387), "metal", "#d79a5c", "horizontal"),
    line([[right, 386], [right, base]], 3),
    [13, 20, 27].map(r => line(arc(right, anchors.slot[1], r, r, -60, 60, 12), 2.1)),
    person(right - 30 * 0.16 * scale, base, { scale, pose: "reach", tint: red, hose: "#333e51" }),
    times(3, i => group(shape(ring(1221 + i * 61, 402, 8, 6, 12), "glass", "#e7efdf"),
      line(arc(1221 + i * 61, 402, 13, 12, 20, 155, 8), 1))),
    times(6, i => shell(1221 + (i % 3) * 61, 467 + Math.floor(i / 3) * 40)));
}
function roughMoor() {
  return ground(rough([[869, 155], [979, 157], [1030, 163], [1112, 172], [1236, 169], [1323, 157], [1384, 151]],
    { amp: 3, seed: 67, closed: false }), 185, { tint: "#88875b" });
}

function lesson() {
  const scene = group(shape(box(869, 724, 515, 185), "interior", "#dfd2b2"),
    shape(box(869, 858, 515, 11), "roof", "#966e4c"), shape(box(869, 870, 515, 39), "foundation", "#c2ae89"),
    nyr(1328, 857, 5.8, { flip: true, pose: "point" }),
    [928, 1022, 1116, 1210].map((x, i) => group(
      shape(box(x - 40, 737, 80, 37), "metal", "#4c6560"),
      // The writing samples are a symbolic key to the four activities.
      i < 2 && times(3, j => {
        const a = x - 22 + j * 17;
        return shape(ribbon(j === 1 ? [[a + 4, 749], [a + 4, 759], [a + 4, 754], [a - 1, 754], [a + 9, 754]] : [[a, 752], [a + 3, 749], [a + 7, 749], [a + 8, 752], [a + 1, 759], [a + 10, 759]], 1.7), "glass", "#f9edca");
      }),
      i === 1 && [0, 180].map(turn => place(group(
        shape(ribbon(smooth([[-32, -10], [-18, -13], [-8, -8], [3, -13], [29, -11]], 6), 2), "glass", "#f3c07b"),
        shape(ring(-32, -9, 3, 2, 9), "interior", "#e8c686")), x, 756, { turn })),
      i === 2 && times(4, j => shape(ribbon([[x - 26, 745 + j * 6], [x + 12 + j * 3, 745 + j * 6]], 1.8), "interior", "#e1dccb")),
      i === 3 && [748, 763].map((y, j) => group(shape(box(x - 28, y - 1, 56, 2), "glass", "#efdebe"),
        times(4, k => shape(ring(x - 27 + 18 * k, y, 4, 4, j ? 8 : 4), "glass", j ? "#eeb974" : "#aaccc4")))),
      chair(x - 20, 857, { scale: 3.7 }), person(x - 14, 857, { pose: "sit", hat: i ? "long" : "hair",
        scale: [4.7, 4.3, 5.2, 4.35][i], tint: [blue, gold, "#674459", red][i] }),
      table(x + 17, 857, { scale: 2.1, w: 20 }))));
  return place(scene, 225, 59, { scale: 0.8 });
}

// Chs. 3–16 repeat a built threshold at different scales. The same wall
// belongs to the start of Sendra’s coercion and the site of the settlement.
function siege() {
  return group(
    section([[869, 884], [933, 884], [957, 890], [986, 919], [1073, 919],
      [1095, 879], [1154, 887], [1205, 882], [1268, 882], [1326, 880], [1384, 876]], 940, 71),
    // Edmen’s stonework breaks before the delegation.
    times(5, j => times(4 - Math.floor(j / 2), i => {
      const x = 876 + i * 17 + (j % 2 ? 6 : 0), y = 875 - j * 9;
      return shape(box(x, y, 16.5, 8.7), "masonry", j % 2 ? "#b2a382" : "#bcab95");
    })),
    [939, 954, 960].map((x, i) => rock(x, 887, { w: 16, h: 15 + i * 4, tint: "#aa9272" })),
    worker(949, 823, 0.53, false, 141),
    K.water(974, 875, 108, 43, { tint: "#799e9e", waves: 4 }),
    boat(1027, 873, { crew: 0, w: 48, scale: 1.96 }),
    lyn(1001, 865, 2.5, { pose: "hold" }), person(1019, 865, { scale: 1.8, hat: "long", tint: red }),
    esha(1055, 865, 2.6, { pose: "spread", flip: true }),
    shape([[1092, 880], [1090, 836], [1113, 817], [1148, 833], [1151, 884]], "foundation", "#9e8968"),
    shape([[1099, 880], [1100, 842], [1115, 832], [1140, 840], [1142, 882]], "cutaway", "#56433d"),
    person(1110, 880, { scale: 2.7, pose: "sit", tint: red }),
    person(1130, 880, { scale: 2.6, flip: true, tint: "#916086" }),
    // A room in the captured tower and the workers at the failing door.
    shape(box(1169, 802, 95, 81), "foundation", "#879e99"),
    shape(box(1177, 821, 78, 58), "cutaway", "#bdc6b0"),
    nyr(1191, 879, 2.9, { pose: "sit" }), person(1215, 879, { scale: 2.7, flip: true, pose: "crouch", tint: red }),
    shape([[1245, 824], [1256, 820], [1250, 841], [1263, 851], [1252, 879], [1244, 872], [1254, 853], [1241, 842]], "metal", blue),
    worker(1276, 820, 0.51, true, 126),
    // The physical tower is gone. Nyr gets a larger room for what survives.
    shape(box(1308, 831, 69, 48), "cutaway", "#e9d3a4"),
    table(1330, 879, { scale: 1.95, w: 16 }),
    shape(box(1317, 840, 22, 13), "metal", blue), line([[1321, 847], [1324, 844], [1327, 849], [1336, 844]], 0.8),
    nyr(1357, 879, 2.2, { flip: true, pose: "reach" }));
}

// Each entry gives the stop, the point touched by a route, the displacement
// of its label and, for details inside larger scenes, the first readable zoom.
const locations = {
  camp: ["Evening camp", [57, 288], [11, 26]],
  pass: ["The pass", [143, 243], [23, 47]],
  door: ["Round door", [311, 192], [0, -19]],
  blood: ["Lineage test", [353, 169], [-5, -50], 2],
  hall: ["Tower base", [430, 204], [0, 31]],
  sleep: ["Suspension", [451, 87], [0, -45]],
  worker: ["High passes", [692, 165], [0, -98]],
  frost: ["Last fire", [812, 282], [-5, 28], 1.6],
  inn: ["Wherryover", [54, 521], [12, 55]],
  dock: ["Landing", [121, 532], [0, -75], 1.8],
  ferry: ["Ferry", [195, 542], [0, 37]],
  bank: ["Far bank", [273, 534], [0, 49], 1.7],
  hill: ["Watacha", [394, 487], [0, 65]],
  circle: ["Petitioners", [462, 506], [-4, 71], 1.6],
  spiral: ["The spiral", [548, 527], [0, 55]],
  burnt: ["Birchari", [655, 516], [0, 66]],
  field: ["The shield", [788, 538], [0, 43]],
  clearing: ["Clearing", [106, 764], [-21, 137]],
  bypass: ["Farbourand bypass", [210, 844], [0, 66], 1.4],
  dark: ["Fireless camp", [295, 864], [-14, 47]],
  portal: ["The arch", [418, 862], [0, 44]],
  lift: ["Flight", [608, 790], [-9, 108]],
  court: ["Lannesite", [772, 834], [0, 62]],
  barrows: ["Barrow country", [923, 230], [13, -22]],
  rim: ["Shaft rim", [left, top], [5, -60]],
  slot: ["Metal lip", [right, base - 107], [-32, -78]],
  light: ["Chamber", [1281, 537], [0, 8]],
  raid: ["Burning camp", [931, 154], [0, -86]],
  run: ["Open moor", [1091, 163], [0, -62], 1.7],
  halt: ["Dimo’s fall", [1211, 163], [0, -56]],
  watch: ["Irkon’s pacing", [1340, 153], [-16, -50], 1.8],
  sums: ["Osteg", [967, 717], [0, 60]],
  border: ["Allenesse", [1043, 717], [0, 60]],
  letters: ["Erinesse", [1118, 717], [0, 60]],
  logic: ["Sara", [1193, 717], [0, 60]],
  teacher: ["Nyr", [1287, 730], [0, 47]],
  edmen: ["Edmen", [917, 880], [0, 36]],
  barge: ["Telm", [993, 869], [0, 39]],
  bargeTalk: ["Coast barge", [1050, 870], [-4, 55], 1.6],
  cave: ["Hideout", [1120, 879], [-12, 34]],
  cell: ["Tower cell", [1209, 878], [0, 34]],
  breach: ["Torn gate", [1252, 857], [32, 26], 1.7],
  lab: ["Laboratory", [1343, 875], [-5, 36]],
};
const anchors = Object.fromEntries(Object.entries(locations).map(([key, [, at]]) => [key, at]));
function sections() {
  const visit = (id, key, label, locator, note, event, item, refs = [0]) => ({
    id, place: locations[key][0], label, locator, note, refs,
    links: [
      { label: "In reading order", hash: "#elder-race-timeline?event=" + event },
      ...(item ? [{ label: "Who speaks?", hash: "#elder-race-voices?item=" + item }] : []),
    ],
  });
  const route = (name, note, ...visits) => ({ name, major: true, note, visits, stops: visits.map(v => v.place),
    refs: [...new Set(visits.flatMap(v => v.refs))] });
  const later = (id, key, label, chapter, note, event, item) =>
    visit(id, key, label, "Ch. " + chapter, note, event, item, [4]);
  const name = key => locations[key][0];
  const leg = (from, to, ...via) => ({ from: name(from), to: name(to), via, directed: true, mode: "land" });
  const skip = (from, to, note) => cut(name(from), name(to), note);
  const west = (id, key, label, chapter, note, event, item, refs = [3]) =>
    visit(id, key, label, "Ch. " + chapter, note, event, item, refs);
  return {
    id: groupId, name: "Two thresholds", sources, anchors,
    note: "Read the left side in three sweeps. Climb to the tower, cross the river with Esha, then follow the damaged worker back from the arch. The upper cutaway shows both Nyr’s awakening and his return for treatment. On the right the voice rises from the shaft before Sendra descends. Only the shaft ticks mark feet. Ground profiles, rooms, poses, colours and the shapes of machines are schematic. Below the class, Edmen frames Sendra’s rise and the settlement. The boat stands for two meetings and the gate for two confrontations.",
    geography: { chart: "elevation", cartouche: [161, 44], horizon: 952, allEstimated: true,
      scale: { label: "THE SHAFT ALONE IS IN FEET" } },
    scene: group(mountain(), westernRoad(), farbourand(), shaft(), lesson(), siege(),
      line([[858, 19], [858, 941]], 2),
      [344, 622].map(y => line([[16, y], [847, y]], 1.5)), [585, 791].map(y => line([[869, y], [1384, y]], 1.5))),
    places: {
      settlements: Object.fromEntries(Object.values(locations).map(([name, at, offset, minZoom]) =>
        [name, { at, offset, major: !minZoom, minZoom, kind: "illustrated" }])),
      titles: {
        "Lynesse answers Esha": [391, 279, 0, 21, "chamber"],
        "“The ancient compact still stands.”": [391, 307, 0, 16, "warning"],
        "A worker hears Nyr": [697, 33, 0, 19, "chamber"],
        "From the river to the woods": [211, 382, 0, 21, "polity"],
        "Allwer leads them west": [646, 382, 0, 22, "chamber"],
        "A borrowed word": [158, 658, 0, 22, "polity"],
        "Esha sends them home": [677, 680, 0, 22, "chamber"],
        "Engines of Reason": [1131, 41, 0, 23, "polity"],
        "About four feet": [1083, 241, 0, 15, "chamber"],
        "Roots · top foot": [1279, 331, 0, 16, "chamber"], "Smooth walls": [1279, 365, 0, 17, "region"],
        "Irkon": [935, 367, 0, 17, "region"], "A door": [935, 395, 0, 17, "chamber"],
        "Blennardt": [935, 439, 0, 16, "region"], "Metal and open": [935, 469, 0, 16, "chamber"],
        "About ten feet": [935, 537, 0, 15, "chamber"],
        "Six still shapes": [1281, 441, 0, 18, "chamber"],
        "Four pupils on Sophos IV": [1124, 620, 0, 21, "polity"],
      },
      details: {
        "Zigzag ascent": { at: [204, 225], minZoom: 2.2, offset: [0, 24] },
        "A voice reaches the rim": { at: [1050, 326], minZoom: 2.1, offset: [24, 16] },
        "Healing capsule on the return": { at: [480, 94], minZoom: 2.6, offset: [0, 20] },
        "A rig of rings": { at: [744, 127], minZoom: 2.2, offset: [0, 16] },
        "Beacon": { at: [418, 863], minZoom: 2.4, offset: [0, -16] },
        "Sara’s two logics": { at: [1193, 663], minZoom: 2.4, offset: [0, 29] },
      },
      regions: { "Lynesse and Esha": [15, 15, 833, 323], "The western road": [15, 350, 833, 264],
        "The portal and the return": [15, 630, 833, 314], "Sendra below the moor": [868, 15, 517, 563],
        "The pupils": [868, 592, 517, 189], "Edmen to the tower": [868, 799, 517, 143] },
    },
    passages: [
      skip("camp", "pass", dawn), leg("pass", "door", [169, 241], [223, 200]),
      leg("door", "blood", [315, 183]), leg("blood", "hall", [357, 192], [372, 196]),
      skip("hall", "sleep", "Chapters 1–2 · The narration leaves the waiting women and enters Nyr’s waking mind."),
      leg("sleep", "hall", [529, 92], [530, 191], [477, 199]),
      skip("hall", "worker", "Chapters 4–5 · Nyr agrees to look. Esha is already guiding the party when the story resumes."),
      leg("worker", "frost", [694, 236], [756, 255]),
      skip("frost", "inn", "Chapter 6 · A day of descent brings the travellers to the town as the gates are closing."),
      leg("inn", "dock", [89, 515]), leg("dock", "ferry", [148, 537]), leg("ferry", "bank", [237, 542]),
      leg("bank", "hill", [304, 513], [337, 504]), leg("hill", "circle", [425, 486]),
      leg("circle", "spiral", [499, 525]), leg("spiral", "burnt", [591, 523], [619, 510]),
      leg("burnt", "field", [696, 517], [727, 534]),
      skip("field", "clearing", "Chapters 13–14 · The group decides to go on. A shout wakes Lyn the next morning."),
      leg("clearing", "bypass", [122, 855], [179, 847]), leg("bypass", "dark", [247, 841]),
      leg("dark", "portal", [330, 853], [380, 859]),
      leg("portal", "lift", [488, 794], [567, 758]),
      skip("lift", "sleep", "Chapter 17 · Esha supplies the destination. Chapter 18 gives Nyr’s account of the capsule."),
      skip("sleep", "court", "Chapter 17 · The story places Lyn at court before revealing how she got Nyr home."),
      skip("court", "hall", "Chapters 17–18 · A summons after nineteen days brings three companions back to the tower."),
      skip("raid", "run", "Sendra · The attack is already over. Behind the fugitives the camp still burns."),
      leg("run", "halt", [1140, 163]), leg("halt", "watch", [1271, 159]),
      skip("watch", "barrows", "Sendra · The lower section enlarges the place where Irkon disappears."),
      leg("barrows", "rim", [955, 234], [988, 262]),
      skip("rim", "slot", descent), leg("slot", "light", [1159, 531], [1221, 537]),
      leg("sums", "border", [1007, 691]), leg("border", "letters", [1072, 691]),
      leg("letters", "logic", [1160, 691]), leg("logic", "teacher", [1230, 692], [1272, 710]),
      skip("light", "edmen", "Chapters 1 and 3 · Sendra reappears as Sendroth outside Edmen. The journey from the moor is omitted."),
      skip("edmen", "cave", "Chapters 3–7 · After the duel the fugitives are in a forest hideout."),
      skip("cave", "cell", "Chapters 7–11 · Ilmoth takes control of the tower. Nyr is now a prisoner."),
      leg("cell", "breach", [1234, 869]),
      skip("breach", "edmen", "Chapters 14–18 · At Edmen, envoys come to terms with the new confederation."),
      skip("barge", "bargeTalk", "Chapters 4 and 12 · Two meetings with Esha. The second takes place on Lannesite waters."),
      skip("bargeTalk", "breach", "Chapters 12 and 14 · Lyn and Sara next appear to Sendra outside the tower."),
      leg("breach", "cell", [1238, 863]),
      skip("breach", "lab", "Chapters 16–18 · After the collapse of the tower’s systems, Nyr works in a new laboratory."),
    ],
    books: [
      book(0, library[0], [
        route("Lynesse and Esha", "Lynesse · Evening to dawn. The climb stops at a door without a handle.",
          visit("climb/camp", "camp", "A second look", "Ch. 1 · Lynesse, evening before the scene break",
            "Lynesse sees the tower again. She wonders whether she stood here as a child. Esha would prefer a bell to summon the Elder.", "bell"),
          visit("climb/compact", "pass", "Esha hears the pact", "Ch. 1 · Lynesse, dawn in the silent pass",
            "Esha doubts the Elder will even let them in. Lynesse replies that her family can still call on his promise. The two women have yet to reach him.", "compact", "esha"),
          visit("climb/door", "door", "No answer yet", "Ch. 1 · Lynesse, last sentence at BingeBooks · Macmillan, Book Details",
            "The sample ends at a plain round door. Macmillan identifies the Elder as Nyr, an anthropologist under orders to stay out of local affairs.", "door", "nyr", [0, 1])),
        route("The summons", "Follow the request into the outpost and down again with the man it wakes.",
          west("summons/knock", "door", "No bell", "1 · Lynesse, a blow against metal",
            "Only once Lyn strikes the door do the women hear a voice. Esha takes the unseen questioner for a spirit guarding the entrance.", "knock", "test", [2]),
          west("summons/finger", "blood", "The price of admission", "1 · Lynesse, the little mouth in the stone",
            "Lyn invokes her ancestry. A small opening by the door takes blood from her finger and the test admits both visitors.", "blood", "test", [2]),
          west("summons/wait", "hall", "The tower stirs", "1 · Lynesse, final exchange inside",
            "Esha wonders where the sorcerer is. Their instructions are to wait. A groan underfoot sounds to Lyn like big parts starting to move.", "wait", null, [2]),
          west("summons/log", "sleep", "No messages", "2 · Nyr, suspension and the empty log",
            "The visitor alert has interrupted a wait of a different kind. Nyr checks for a message from the Explorer Corps and finds nothing after 291 Earth years.", "log", null, [2]),
          west("summons/mistake", "hall", "The wrong woman", "2–4 · Nyr’s greeting, Lynesse’s correction and his decision",
            "Nyr descends and welcomes Astresse. The petitioner corrects him by three generations. He refuses to settle a local quarrel but agrees to investigate the new threat.", "mistake", "orders")),
        route("Esha’s road", "The guide chooses a shortcut. At the river her contacts supply transport and a physical clue.",
          west("road/start", "hall", "Leave to investigate", "4 · Nyr’s parting reply",
            "The concession is narrow. Nyr will see whether this is a matter in which he ought to act. Lyn has yet to tell him who authorised her expedition.", "offer", "pact"),
          west("road/worker", "worker", "A broken sword", "5–6 · Lynesse steps in front of Nyr, who identifies the worker",
            "Esha avoids the cart roads. When the flying machine dives at Nyr, Lyn puts herself between them. The weapon fails where the Elder’s instructions succeed.", "miner"),
          west("road/frost", "frost", "A warm night apart", "5–6 · Lynesse at the fire, Nyr on temperature control",
            "Lyn and Esha need a fire. The apparently impervious Elder keeps his distance and adjusts the temperature of his clothes.", "clothes"),
          west("road/inn", "inn", "A dangerous lodging", "6 · Nyr at the inn, the cutting tool",
            "Esha secures shelter just inside the town. Men who mean to take Nyr’s horns flee with burns. His warning about the building sounds to the crowd like a sufficient sentence.", "horns", null, [3, 5]),
          west("road/dock", "dock", "A royal announcement", "7 · Lynesse, copper gorget and replacement sword",
            "Lyn puts on the sign of authority and addresses refugees as if the queen had sent her. Esha obtains passage and supplies a new sword.", "gorget", null, [3, 5]),
          west("road/claw", "ferry", "A mottled claw", "7 · Lynesse, three ferrywomen and the cloth",
            "The ferry crew belong to Esha’s people. On board, the sample Esha secured gives Nyr something tangible to test for signs of a machine.", "claw"),
          west("road/bank", "bank", "An argument delayed", "7 · Lynesse after Esha pays the crew",
            "Lyn waits until the boat has pulled away to challenge Nyr. She cannot quietly accept his dismissal of the accounts of people who have lost their homes.", "bank"),
          west("road/hill", "hill", "A throne too large", "8 · Nyr, Watacha’s palisade and wooden throne",
            "Refugees fill the slopes and crowd the settlement. A girl on an oversized throne has to answer for what happened to the expedition sent into the forest.", "hill"),
          west("road/assembly", "circle", "A public hearing", "9 · Lynesse, heralds and the platform outside Watacha",
            "The walls enclose too little space for the gathering. Jerevesse’s heralds carry her words through the crowd. An exile comes forward with a route west.", "circle")),
        route("Allwer’s way back", "Allwer retraces part of his escape with people who have finally believed him.",
          west("guide/offer", "circle", "The broken tree", "9 and 11 · Allwerith’s testimony and Lyn’s bargain",
            "Allwerith speaks with his mutilated hand visible. Birchari punished his warning. Watacha hears it. Lyn offers pardon and employment for his guidance, and the women begin to call him Allwer.", "guide", null, [3, 5]),
          west("guide/spiral", "spiral", "A signal close by", "11 · Nyr, analysis of the spiral",
            "Small animals form one fused structure. Nyr can trace a pattern across several wavelengths only while he stands near it. Testing the tissue gives him no microbial explanation.", "spiral"),
          west("guide/ruins", "burnt", "Already inside", "12 · Lynesse and Allwer at the burnt walls",
            "Allwer leads them to the ruined town that drove him away. Fire has been through it. He tells Esha the danger had already got in among the people.", "burnt"),
          west("guide/watch", "field", "A watch over the dead", "13 · Nyr wakes beneath a covering",
            "Allwer has been sitting beside Nyr’s apparently lifeless body. He helps the injured Elder to his feet and on to Esha, whose face now carries the mark.", "field")),
        route("Through the Ordwood", "The route skirts Farbourand. A night without fire separates the walk from the attempt on the portal.",
          west("wood/shield", "field", "Work under cover", "13 · Nyr extends the field",
            "Nyr’s protection can include Esha. While it interrupts the invading influence, Lyn and Allwer can help remove the growth. Esha will carry scars.", "surgery"),
          west("wood/rings", "clearing", "The worker returns", "14 · Lynesse, Allwer’s cry at dawn",
            "The worker’s ring wings scatter dust in the clearing. The machine has lost a leg. It strips bark from a tree before Nyr sends it up again to conserve what power it has left.", "rings"),
          west("wood/skirt", "bypass", "Keep clear of town", "14 · Lynesse, trees and the detour past Farbourand",
            "Animal bodies seem to grow straight into the wood. The company gives the outpost a wide berth. Allwer finds them a place to stop near the source.", "bypass"),
          west("wood/circle", "dark", "Stories in the dark", "14 · Lynesse, hands joined",
            "Nyr needs time to let his feelings through. Lyn offers the company of a fireside without lighting one. The four tell stories and make a circle with their hands.", "stories"),
          west("wood/blade", "portal", "The cut", "16 · Lynesse and Nyr at the arch",
            "Lyn turns her blade on Nyr at his request. What he tears free and leaves at the arch looks to her like part of his body. His closing account identifies the locator.", "beacon", null, [3, 5]),
          west("wood/flight", "lift", "Both aboard", "16 · Lynesse, the worker reactivated",
            "Lyn refuses to leave Nyr. The machine carries them clear as a violent light flares behind them. They still need a way to tell it where to go.", "flight")),
        route("The word for home", "The order to return takes two travellers back to the tower. A later invitation brings three.",
          west("home/command", "lift", "Esha’s command", "17 · Lynesse recalls the reunion with Esha and Allwer",
            "Lyn has given orders without effect. Esha has listened to Nyr and knows the forms a simple idea can take in many languages. Her word for home sends the worker away with Lyn and Nyr.", "home", "return"),
          west("home/capsule", "sleep", "Burial or treatment?", "17–18 · Lynesse’s memory and the recording Nyr reviews",
            "Lyn thinks she has laid the Elder to rest. The tower recording shows her getting his body into a healing capsule. The upper cutaway stands for the two uses of the tower, sleep and treatment.", "capsule"),
          west("home/audience", "court", "Esha returns", "17 · Lynesse, the queen’s audience and the messenger",
            "Esha’s testimony makes the tale harder to dismiss. Nineteen days after her return a messenger reports a flying creature’s invitation for Lyn, Esha and Allwer.", "summons", null, [3, 5]),
          west("home/reunion", "hall", "Only the companions", "18 · Nyr, the escort and the offer",
            "The escort camps outside. Nyr watches Allwer’s fingers grow back and considers a life among Lyn’s people. His thought of taking an apprentice gives the tower a future beyond observation.", "apprentice", "return", [3, 4, 5])),
      ]),
      book(1, library[1], [
        route("Sendra and Kaille", "Sendra · From the collapse of the turf to the first light underground. The descent falls in a scene break.",
          visit("moor/call", "barrows", "A voice in the dark", "Ch. 1 · Sendra, Irkon’s disappearance",
            "Irkon disappears and calls up about a hole, then a door. Blennardt looks down and confirms both. Sendra is still some way off.", "call", "irkon"),
          visit("moor/rim", "rim", "Sendra looks down", "Ch. 1 · Sendra, Kaille brings him to the shaft",
            "The shaft looks square, roughly four feet across and ten deep. Roots show in the top foot of this collapse. Blennardt climbs down and calls back that the door is metal and open.", "rim", "blennardt"),
          visit("moor/slot", "slot", "Metal under his hand", "Ch. 1 · Sendra, first paragraph after the scene break",
            "The door has slid away. Sendra feels metal around the slot it left. Kaille lends him a shoulder to walk through.", "touch", "sendra"),
          visit("moor/light", "light", "Six shapes", "Ch. 1 · Sendra, Irkon’s fingers and the last movement",
            "Irkon’s touch brings light. Kaille names six servants of Lucef Half-Elder. Something else moves. The UK synopsis calls Ilmoth the outlaw’s ally. In chapter 7 Sendra identifies her as the girl from the mound.", "legend", "kaille", [0, 3, 4])),
        route("The survivors", "Kaille supports two different companions in the opening. Irkon’s restless circuit leads to a discovery.",
          visit("flight/camp", "raid", "A beacon to flee", "Ch. 1 · Sendra, view back at the camp",
            "There is no safe distance yet. The wall, cabin and store mark the camp by their fires. Irkon wonders who could have told soldiers where to look.", "fires"),
          visit("flight/dart", "run", "An open stretch", "Ch. 1 · Sendra, the dart wound and the lack of cover",
            "A wound in the side drains Sendra’s strength. He thinks of staying to delay pursuit and can see no bridge or narrow place where he might do it.", "dart"),
          visit("flight/dimo", "halt", "A burden suddenly still", "Ch. 1 · Sendra, Kaille’s discovery",
            "Kaille may have carried Dimo on after his death. When she realises what has happened, Sendra drops to the turf. His promise of a grave exceeds what he can manage.", "dimo"),
          visit("flight/pace", "watch", "Still on his feet", "Ch. 1 · Sendra, the three companions",
            "While the others squat or sit, Irkon paces. Blennardt can name the country better than he can. Sendra watches him stray a little way off.", "pace"),
          visit("flight/turf", "barrows", "The break in the turf", "Ch. 1 · Sendra, the yelp and the silence",
            "Sudden movement, a pause and an absent man are all that Sendra can make out from ground level. Irkon’s voice will identify the hole and then the door.", "fall", "irkon")),
        route("Nyr’s rounds", "Nyr describes three siblings and one cousin. The order follows his account of their work.",
          visit("lesson/sums", "sums", "Arithmetic", "Ch. 2 · Nyr, Osteg at work · Dramatis Personae, The Court",
            "Osteg, the Regent’s middle child, is working out sums. His sisters find other uses for lesson time.", "pupils", "children", [0, 1]),
          visit("lesson/drawing", "border", "A margin alive", "Ch. 2 · Nyr, Allenesse’s equations",
            "Allenesse finishes quickly so she can work on her border of intertwined plants and animals. To her teacher, the figures have an uncomfortable familiarity.", "weight", "children"),
          visit("lesson/mail", "letters", "Other business", "Ch. 2 · Nyr, Erinesse’s correspondence · Dramatis Personae, The Court",
            "The eldest of the Regent’s children has correspondence to attend to. Nyr’s private doubts about his teaching extend well beyond the distractions in front of him.", "mail", "children", [0, 1]),
          visit("lesson/board", "logic", "Two languages of command", "Ch. 2 · Nyr, Sara’s board",
            "Sara is Lyn’s daughter. One chain of logic directs ancestral machines. A second system gives her a start on the technology of Nyr’s own people.", "sara", "sara"),
          visit("lesson/motion", "teacher", "The lesson turns", "Ch. 2 · Nyr, final reflections on his apprentice · Author, Engines of Reason",
            "Nyr draws his lesson from the tower and stays for Sara. Tchaikovsky places the estranged teacher and Lyn together again when a brigand commands ancient machinery.", "stay", "sara", [0, 1, 2])),
        route("Sendroth’s confederation", "Sendra identifies the girl from the mound after the first defeat. His ambitions take him from a broken town wall to a captured tower and back to Edmen.",
          later("brigand/mound", "light", "The giver", "7 · Sendra, PT52, retreat from Nyr",
            "In the forest hideout Sendra remembers who gave him the monsters. He names Ilmoth as the girl from the mound. Kaille’s legend had given the six a name before anyone named her.", "cave", "ilmoth"),
          later("brigand/headman", "edmen", "Stone against jaws", "3 · Sendra, PT22–26, Shon and the wall",
            "Sendra has pitched a tent outside Edmen and offered the protection he claims to give Minian and Brackish Way. The machines reduce the walls to rubble. The headman has lost the means of refusing.", "walls"),
          later("brigand/hideout", "cave", "A diminished following", "7 · Sendra, PT52–54, cave of slabs",
            "After Nyr and Lyn turn back the machines, Sendra sits in a forest cave built of fitted slabs. The prospect of founding another Enclave has receded. Ilmoth still needs someone to speak to the human world for her.", "cave"),
          later("brigand/captive", "cell", "An older grievance", "11 · Sendra, PT76–80, the horns and Ceryon",
            "Nyr is confined in his own tower. Sendra presses him about the fate of Ceryon Enclave. Lannesite took his home on the way to suppressing a challenge from the Regent’s sister.", "ceryon"),
          later("brigand/gloves", "breach", "News through glass", "14 · Sendra, PT93–95, the signal outside",
            "His gauntlets register a presence. The child looks at the gloves. Her mother gets close enough to hold a sword on him, and Sendra warns them that Ilmoth is dangerous.", "gloves"),
          later("brigand/treaty", "edmen", "Boundaries in writing", "18 · Everyone, PT122–124, delegates at Edmen",
            "Edmen, Minian, Brackish Way, Telm and other towns now form a confederation under Sendroth and Lynesse Regent. Cantiresse carries greetings from Daimlesse and embraces her sister to seal the agreements.", "peace")),
        route("Esha, Lyn and Sara", "The Coast can move news as well as travellers. A child at a ceremonial meeting will have to interpret a voice even Nyr struggles to hear.",
          later("envoys/telm", "barge", "Ties on the water", "4 · Nyr, PT35–37, Alwer’s private meeting and the voyage",
            "At Telm, Alwer sends away his staff. Esha remains Nyr’s friend despite the breach with Lannesite. He can travel aboard a Coast vessel and spends much of his passage below deck.", "telm"),
          later("envoys/deck", "bargeTalk", "Two insignia", "12 · Lyn, PT81–82, the formal meeting on deck",
            "At a later meeting Lyn wears her gorget and Esha a white scale. Sara sits behind Lyn. A dispute over trade has made imported goods expensive, and the envoys need a wording both sides can accept.", "scale"),
          later("envoys/approach", "breach", "A child at the tower", "14 · Sendra, PT94–95, the princess and her child",
            "Outside the occupied tower, Sendra recognises the resemblance between Sara and Lyn. He tells them Nyr is Ilmoth’s prisoner.", "gloves"),
          later("envoys/signal", "cell", "A voice at Sara’s neck", "15 · Nyr, PT102–105, the necklace and the satellite",
            "While Lyn and Sendroth seek a settlement, Nyr asks Sara to locate the small voice. A different connection becomes terribly clear. Ilmoth has reached the weapon in orbit.", "orbit"),
          later("envoys/door", "breach", "The gate gives way", "16 · Lyn, PT106–108, the workers outside",
            "Lyn almost takes Sara straight into the machines. Sara shuts the door but the workers can dismantle the structure they built. One tears the gate away.", "gate"),
          later("envoys/lamps", "lab", "The question left for Nyr", "18 · Everyone, PT120 and PT124–125, second visit to the laboratory",
            "After the celebrations Lyn finds the laboratory still lit. The specimen came from Ilmoth. The presence in Sara remains inside her, and Nyr cannot offer to remove it.", "future")),
      ]),
    ],
  };
}
publish(sections());

// Count selected passages in reading order, including memories and reports.
function chronicle() {
  const events = [], segments = [], eras = [], ticks = [];
  function chapter(i, id, label, where, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "everyone" });
    eras.push({ id, t0, t1, segment: id, label });
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: where, major: true });
    for (const [key, track, name, date, scene, note, kind = "milestone", refs] of rows) {
      const speaker = i === 0 ? "Ch. 1 · Lynesse" : id === "lesson" ? "Ch. 2 · Nyr" : "Ch. 1 · Sendra";
      const numbered = /^\d+ ·/.test(scene);
      const locator = numbered ? "Ch. " + scene : speaker + " · " + scene;
      const timed = /morning|night|later|dawn|childhood|evening|after|return|awakening|before|recalled|earlier|during|recovery/i.test(date);
      events.push({ id: key, track, name, date: timed ? date : undefined, note, kind,
        locator: timed ? locator : locator + " · " + date,
        major: kind !== "milestone" || ["compact", "touch", "home", "apprentice", "gate", "future"].includes(key),
        t: events.length + 0.5, readingOrder: events.length + 1, segment: id, era: id,
        books: [novels[i]], refs: refs || (numbered ? [i ? 9 : 4] : [i]) });
    }
  }
  chapter(0, "memory", "Elder Race", "Ch. 1", [
    ["pursuit", "thought", "The pursuit", "Childhood", "War-shrine pilgrimage",
      "Lynesse recalls the cerkitts tracking her up the landslip. The court had come to honour earlier victories. She slipped away to climb."],
    ["tower", "sight", "A single rock", "First climb", "The tapestries and the overhang",
      "She stopped when she saw the tower. Artists gave it bricks and a pointed roof. The building she remembers seems carved out of the mountainside.", "discovery"],
    ["again", "sight", "Here again?", "Evening", "Second sight of the tower",
      "This time Lynesse is grown. She may be standing where she stopped as a child, but she cannot be sure."],
    ["bell", "voice", "Esha’s bell", "Camping", "Before the scene break",
      "Esha proposes a bell that would summon the Elder. Lynesse thinks she would have rung it as a child out of sheer curiosity."],
  ]);
  chapter(0, "climb", "The climb", "Dawn", [
    ["quiet", "sense", "Unease", "The pass", "Dawn after the scene break",
      "No animal calls reach Lynesse. She feels something almost like a sound beyond her hearing. The silence leaves the cause of her unease open."],
    ["question", "voice", "Will he open?", "Uphill", "Esha’s question",
      "Esha Free Mark wonders whether the Elder would even open his door. Getting his help seems still less certain."],
    ["compact", "voice", "Lynesse replies", "The pact", "Reply to Esha",
      "Lynesse insists that the old compact holds. Esha hears her answer while they are still climbing."],
    ["door", "sight", "Round door", "Arrival", "Last sentence at BingeBooks",
      "The two women stand at a round door without fittings. At this point the Elder has yet to answer."],
  ]);
  chapter(0, "summons", "Nyr wakes", "Ch. 1–4", [
    ["knock", "voice", "Who calls?", "Outside", "1 · Lynesse, metallic knock",
      "A voice from the doorway asks who is there. Its strange speech reminds Lyn of old texts read aloud. Esha gives the speaker a job in the household of a wizard.", "discovery", [3]],
    ["blood", "sense", "A prick", "The test", "1 · Lynesse, proof of lineage",
      "The women have announced Lyn’s descent. A small mouth in the stone takes a more exacting proof. Lyn puts in a finger and the door recognises her blood.", "milestone", [3]],
    ["wait", "sight", "Inside", "The threshold", "1 · Lynesse, the opening and final groan",
      "The door comes apart to admit them. The sorcerer has yet to appear. What Lyn first takes for a groan from a living thing sounds increasingly mechanical.", "milestone", [3]],
    ["log", "machine", "291 years", "Awakening", "2 · Nyr, the Explorer Corps and the contact log",
      "Nyr’s first thought on waking is a message from home. The satellites return an empty log. Most of the 291 Earth years without contact have passed under suspension.", "revelation", [3]],
    ["dcs", "sense", "A reprieve", "The alert", "2 · Nyr, the decision to use cognitive shielding",
      "Depression leaves even a small decision almost beyond him. His system can disconnect the feeling from his ability to act, provided he makes time to experience it later.", "milestone", [3, 6]],
    ["permission", "machine", "Prior orders", "The outpost", "2 · Nyr, authorisation of visitors",
      "The outpost has acted on his own standing instruction. A precaution against cultural contamination has to contend with his personal history among these people.", "revelation", [3]],
    ["mistake", "voice", "Astresse?", "Greeting", "2 · Nyr, the Regent he remembers",
      "He welcomes the woman he once helped. His visitor answers that Astresse was her great-grandmother. The years of sleep that make this mistake possible have carried an alliance into legend."],
    ["refusal", "voice", "He refuses", "The appeal", "3 · Lynesse, the comparison to Ulmoth",
      "Lyn tries to present the new danger as another Ulmoth. Nyr turns away from what he thinks is a local dispute. Her prepared speech is suddenly of little use.", "milestone", [4, 2]],
    ["offer", "thought", "A narrower offer", "Departure", "4 · Nyr, the limits of his promise",
      "Nyr can imagine a local warlord using an old machine. He consents to see whether the danger warrants interference. His own wish to be involved makes him an uneasy judge."],
  ]);
  chapter(0, "west", "The west road", "Ch. 5–9", [
    ["miner", "machine", "Sword and shell", "High passes", "5 · Lynesse, the dive at Nyr · 6 · Nyr, the mining robot",
      "Esha’s shortcut avoids the cart road. The flying machine makes for Nyr. Lyn intervenes with her blade and loses it. His orders bring the machine down intact.", "battle"],
    ["clothes", "sense", "Warmth", "Night", "5 · Lynesse, camp before Wherryover · 6 · Nyr, temperature control",
      "The women huddle at the fire. Nyr sits off by himself and can adjust the temperature of his garments. His protection from the cold does little for the isolation he feels.", "milestone", [4, 8]],
    ["rule", "voice", "An exception", "The inn", "6 · Nyr, conversation before retiring",
      "Nyr realises the queen never approved the quest. He explains why he can help against a threat that originates outside the ordinary workings of local society. Royal orders have little bearing on that duty."],
    ["horns", "sense", "Burnt hands", "Wherryover", "6 · Nyr, the attempted cutting and the warning outside",
      "Men try to cut off Nyr’s horns. The burns they suffer and his warning about radiation persuade the onlookers that the men have been punished enough. The unintended judgment bothers him."],
    ["gorget", "voice", "The gorget", "The crowd", "7 · Lynesse, address to Wherryover · PT37",
      "Lyn has already revealed her rank. Wearing the copper gorget she now claims to be the queen’s emissary. Refugees hear an unexpected promise from a state with little reason to help them.", "milestone", [4, 8]],
    ["claw", "machine", "A claw", "The ferry", "7 · Lynesse, cloth unfolded in the boat",
      "Three women of Esha’s people ferry the party across. Nyr finds no manufactured parts in the damaged claw. The absence of one expected kind of evidence tempts him to dismiss the whole account."],
    ["bank", "voice", "A rebuke", "Across the river", "7 · Lynesse, after the fare is paid",
      "Once the crew has gone, Lyn protests against Nyr’s readiness to discount the forest people’s losses. A quarrel that begins with what counts as evidence leaves both unsure who should apologise."],
    ["hill", "sight", "A crowded hill", "Watacha", "8 · Nyr, shelters on the slope and Jerevesse on the throne",
      "A palisade encloses only part of the displaced population. The young ruler left behind after the expedition to the west has a wooden throne much too large for her.", "discovery"],
    ["circle", "voice", "A warning", "Outside the walls", "9 · Lynesse, the petitioners and Allwerith · PT56–57",
      "Allwerith says he saw the first growth near Farbourand. He survived to warn Birchari and was beaten for his trouble. At Watacha, at last, his account has an audience.", "revelation", [4, 8]],
    ["magic", "thought", "Esha’s test", "After the assembly", "9 · Lynesse, the argument about magic and the Elder’s hands",
      "Nyr denies the existence of magic. Esha asks what he means by it. The ability to understand and direct forces in the world fits the explanation she already has."],
  ]);
  chapter(0, "wood", "The Ordwood", "Ch. 10–14", [
    ["paired", "voice", "Two tellings", "The origins", "10 · Nyr and Lynesse, parallel accounts of the first ship",
      "In the paired columns generations grow up and die aboard a vessel. What Nyr relates as a voyage between worlds reaches Lyn in the terms of a sea journey through darkness.", "divergence"],
    ["guide", "thought", "A pardon", "Next morning", "11 · Nyr, Lyn’s terms for Allwerith",
      "Lyn offers a pardon and a position in exchange for guidance. The women shorten the exile’s name to Allwer. Nyr considers how little hope the local penalties usually leave for rehabilitation."],
    ["spiral", "machine", "A spiral", "Forest", "11 · Nyr, the fused animals and the tissue test",
      "Bodies have grown together into one coiled structure. Nyr can detect a changing electromagnetic pattern in its immediate vicinity but finds nothing unusual under examination of a sample.", "discovery"],
    ["burnt", "sight", "Burnt walls", "Birchari", "12 · Lynesse, the town under ash",
      "Allwer has brought his party to the settlement where he warned the inhabitants in vain. The signs of fire do not tell them how the invader got in."],
    ["signal", "voice", "A reply", "Within Birchari", "12 · Lynesse, Nyr silencing the three shapes",
      "Nyr detects a voice the others cannot hear. His own interference stops the advancing shapes. Then he thinks the signal is addressing him directly.", "revelation"],
    ["wound", "sense", "Pierced", "The warning", "12–13 · Lynesse sees the blow, Nyr feels it",
      "Esha cries out. The thing that had once been human strikes through Nyr’s abdomen. The next chapter splits his thoughts between pain, damage reports and orders to his own systems.", "battle"],
    ["field", "machine", "Two hours", "Recovery", "13 · Nyr, satellite clock and the covering pulled away",
      "Nyr’s internal sense of time has failed. The satellite gives him almost two hours since the injury. Allwer, who had been watching over his body, startles when he sits up."],
    ["surgery", "sense", "Esha’s face", "Treatment", "13 · Nyr, extending the field and removing the growth",
      "Esha remains lucid as the mark spreads across her cheek. Nyr extends his protection to include her. With the connection broken the others can help remove the growth. Scars remain."],
    ["rings", "machine", "Ring wings", "Dawn", "14 · Lynesse, the machine at the clearing",
      "Allwer’s shout wakes Lyn. The machine from the pass has lost a leg, yet it can still tear into a tree. Nyr sends it aloft to wait.", "discovery"],
    ["bypass", "sight", "A detour", "Beyond Birchari", "14 · Lynesse, the trees and the way around Farbourand",
      "The line between the bodies of animals and the trunks they touch has disappeared. The group avoids the surrounded frontier town. Allwer judges them close to the source by nightfall."],
    ["stories", "sense", "Joined hands", "Camp without fire", "14 · Lynesse, stories and the last hand in the circle",
      "Nyr must let the shield down to feel what he has postponed. Lyn substitutes stories for the fire they dare not light. Allwer completes the circle when they join hands."],
  ]);
  chapter(0, "home", "The arch and the tower", "Ch. 15–18", [
    ["drone", "machine", "A doorway", "Reconnaissance", "15 · Nyr, the drone above the tangled arch",
      "Following the satellite map and Allwer’s directions, Nyr sends a small drone ahead. Its instruments can make little of what lies inside the frame. The signal is strongest at the opening.", "discovery"],
    ["teeth", "machine", "The arch bites", "First attempt", "15 · Nyr, the worker’s attempt to dismantle the arch",
      "The damaged worker can still drive teeth into the frame. The fabric responds with barbed tendrils. Lyn sees the end of one plan as the moment to take her sword through the gateway herself.", "battle"],
    ["choice", "voice", "Cut here", "At the arch", "16 · Lynesse, the point beneath the ribs · PT106",
      "Nyr goes with Lyn. At the frame he turns to her with arms outstretched and gives an instruction unlike anything she expected to hear on a quest to kill a demon.", "milestone", [4, 8]],
    ["beacon", "sense", "The blade", "The wound", "16 · Lynesse, the worker stirring and Nyr’s hand in the wound",
      "A sound behind her starts the cut. Lyn drives the blade in at Nyr’s insistence. He reaches inside the wound and leaves what he extracts at the gateway.", "battle"],
    ["flight", "sight", "A flash behind", "Escape", "16 · Lynesse, the worker takes off with two riders",
      "The worker moves again. Lyn gets Nyr aboard as well and they rise unsteadily above the scene. Only in retreat does she see the flare behind them."],
    ["court", "voice", "Disbelief", "At court", "17 · Lynesse, the queen and the returning companions",
      "Lyn has a story she cannot persuade her mother to take seriously. Esha and Allwer have seen the corruption peel away, but the crown has little interest in restoring the forest kingdoms."],
    ["home", "voice", "One word", "Recalled flight", "17 · Lynesse, Esha’s account of getting the machine moving",
      "Lyn’s commands cannot send the worker back. Esha has paid attention to the Elder’s language. One elementary idea, home, is enough to get Lyn and Nyr to the tower.", "revelation"],
    ["summons", "sight", "An invitation", "Nineteen days later", "17 · Lynesse, the courier’s description · PT111",
      "Nineteen days after Esha’s return, a messenger describes the metal flyer that addressed her. The Elder wants the three companions at the tower. Lyn finally has an answer for the court.", "milestone", [4, 8]],
    ["silent", "machine", "Beacon lost", "After waking", "18 · Nyr, the unanswered satellite calls · PT112",
      "The object Nyr tore out was his locator. The last position the satellite knew was the arch it destroyed. Any arriving rescuers will be told the anthropologist is dead.", "revelation", [4, 8]],
    ["capsule", "machine", "A recording", "The outpost", "18 · Nyr, playback of the healing capsule",
      "Where Lyn thought she had arranged a burial, Nyr sees the outpost deploy a healing capsule. He sends a drone west to check that the signal really has ceased."],
    ["apprentice", "sense", "The last shield", "Reunion", "18 · Nyr, Allwer’s fingers and the closing exchange · PT115",
      "The escort waits outside as Allwer’s fingers regenerate. Nyr thinks of becoming a court wizard and taking an apprentice. He lifts his cognitive shield and lets himself feel a moment of happiness.", "milestone", [4, 8]],
  ]);
  chapter(1, "moor", "Engines of Reason", "Ch. 1 · Sendra", [
    ["dart", "sense", "A dart wound", "The flight", "The first paragraph",
      "Sendra has run on in spite of a wound in his side. The shock of it no longer protects him from pain and every breath costs him something."],
    ["dimo", "sense", "Dimo’s weight", "The halt", "Kaille’s discovery",
      "Kaille has been supporting Dimo by the shoulders and may have gone on carrying him past his death. Sendra falls as soon as she realises he is dead.", "death"],
    ["fires", "sight", "Fires behind", "Looking back", "The cabin, wall and store",
      "They can still see the hideout burning. The very thing that could guide them back tells them to move on."],
    ["pace", "sight", "One still walks", "The survivors", "Irkon on his feet",
      "Irkon alone keeps pacing while the others have stopped. He wants to know how the soldiers found a hideout meant to be secret."],
    ["count", "thought", "Four left?", "The flight", "The wounded leader counts survivors",
      "Sendra, once Sendr of the Enclave and now Sendreth Brand-Mark, thinks as few as four of his sixty-eight survived the attack."],
    ["barrows", "thought", "Burials?", "The moor", "Blennardt names the barrow country",
      "Two stories put regents or the servants of Lucef Half-Elder below the mounds. Earlier attempts to dig turned up soil."],
    ["fall", "sense", "A yelp", "Sudden silence", "Irkon disappears from ground level",
      "A cry and a movement catch Sendra’s attention. From the ground he can no longer see Irkon. Blennardt has her weapon ready."],
    ["call", "voice", "Irkon calls", "The fall", "Irkon disappears",
      "His companions hear him announce a hole, then a door. Sendra props himself up on his elbows."],
    ["look", "voice", "Both there", "From above", "Blennardt peers down",
      "Blennardt confirms both discoveries from the rim. Sendra asks Kaille to help him get there."],
    ["rim", "sight", "Roots", "At the rim", "Kaille brings Sendra to the edge",
      "Sendra can see a square shaft, the roots at the top and smooth earth below. The shaft looks about four feet across and ten deep.", "discovery"],
    ["metal", "voice", "Metal and open", "From below", "Blennardt climbs down",
      "Now Blennardt calls up from below. She reports metal, then an open doorway. Sendra is still above."],
  ]);
  chapter(1, "below", "Below", "Ch. 1 · Slot", [
    ["touch", "sense", "A metal edge", "The slot", "First paragraph after the scene break",
      "Sendra can feel the metal surround of the slot in the wall. This is his first direct evidence for the material. The door itself has withdrawn.", "discovery"],
    ["shoulder", "sense", "Kaille’s help", "Crossing", "Sendra volunteers to go first",
      "Sendra goes first with his weight on Kaille’s shoulder. His bravado depends on her strength."],
    ["glow", "machine", "A slow light", "Inside", "Irkon touches something",
      "Irkon’s touch brings a crackle and the chamber grows lighter. He has burnt his fingers. Six curled forms become visible."],
    ["legend", "voice", "Kaille names six", "The legend", "After Irkon’s touch",
      "Kaille calls the motionless forms the servants of Lucef Half-Elder. The name comes from the story about the barrows."],
    ["move", "sight", "Movement", "Half-light", "Last lines before Nyr",
      "The six remain still. Something at the edge of the light moves into view. Sendra entertains both disaster and rescue."],
  ]);
  chapter(1, "lesson", "Nyr", "Ch. 2", [
    ["pupils", "sight", "Three pupils", "Roll call", "The Regent’s children",
      "Osteg works at sums. Allenesse adds a border to her equations and Erinesse turns to her correspondence. Nyr has one more pupil to visit."],
    ["mail", "sight", "Other business", "The eldest", "Erinesse’s letters · Dramatis Personae, The Court",
      "The eldest of Daimlesse’s children is answering letters. Nyr has set the same problems for all his pupils, but the older girl has found other work to do.", "milestone", [1, 5]],
    ["weight", "sense", "A buried response", "The drawing", "Allenesse’s interwoven animals",
      "The drawing stirs an old distress in Nyr. He can postpone feeling it and smile for the children."],
    ["sara", "thought", "Two logics", "Sara’s board", "The last pupil’s incantations",
      "Nyr reads the incantations of Lyn’s daughter as instructions for ancestral machines. She has started on the distinct logic of his own people."],
    ["motion", "voice", "Motion", "The lesson", "Nyr takes his place",
      "Nyr draws his lesson on motion from his tower’s database. Much of his work lies in finding words that his pupils can understand."],
    ["stay", "thought", "Why stay?", "After the lesson", "2 · Nyr, PT17, the apprentice",
      "In the library sample Nyr goes on to explain why he stays at court. He has begun to teach Sara about his own people, reversing the direction of his work as an anthropologist.", "milestone", [5, 9]],
    ["border", "voice", "A visitor", "During exercises", "2 · Nyr, PT18–21, Cantiresse and the border towns",
      "Cantiresse comes to the classroom with news of brigandry near Minian and Edmen. Lyn is out there. Nyr recognises that any misuse of the old machines would be his responsibility.", "milestone", [5, 9]],
  ]);
  chapter(1, "uprising", "Sendroth", "Ch. 3–7", [
    ["tent", "voice", "An ultimatum", "Edmen", "3 · Sendra, PT22–25, Shon’s answer",
      "Sendra now goes by Sendroth Sorcerer. He brings a delegation to Edmen and invokes Minian and Brackish Way. The headman will not yield to threats that might be no more than rumour.", "milestone", [5, 9]],
    ["walls", "sight", "Stone to dust", "Outside the walls", "3 · Sendra, PT25–26, jaws at work",
      "One machine bites into stone. By the time the headman and the other delegates have gone the walls are rubble. A woman from Lannesite remains to face the new sorcerer.", "battle"],
    ["introduce", "voice", "Two titles", "In the tent", "3 · Sendra, PT30–31, introduction to Ilmoth",
      "Lyn insists on her independence in the negotiation. Sendra introduces Lynesse Second Sister to Ilmoth Elder, who wants the visitor kept there."],
    ["telm", "sense", "Old friends", "Telm", "4 · Nyr, PT35–37, the handshake and the private meeting",
      "Alwer greets Nyr with a rare touch of bare hands. Esha is still a friend despite the hostility between the Coast and Lannesite. Nyr can take passage with her people.", "milestone", [5, 9]],
    ["collar", "machine", "A whisper", "Among the bandits", "5 · Lyn, PT39–40, the threads at her neck",
      "Lyn feels the shirt the tower made for her begin to vibrate. A message from Nyr has travelled from the horns on his head to her collar through a channel the brigands need not hear."],
    ["claim", "voice", "Mine to command", "The encounter", "5 · Lyn, PT41–43, two Elders",
      "Nyr denies he serves the Regent’s territorial ambitions. When he silences Sendroth’s machines a woman with neither horns nor a woven device asserts her own command over them.", "milestone", [7, 9]],
    ["duel", "machine", "A duel", "Ancient workers", "6 · Nyr, PT46–48, shutting down the robots",
      "Nyr sees earthmoving equipment where the stories put monsters. Every time he switches the workers off Ilmoth can wake them. With Lyn’s help he can begin to shut out the competing signals.", "battle", [6, 9]],
    ["cave", "thought", "The girl below", "A forest cave", "7 · Sendra, PT52–54, the retreat",
      "Sendra remembers Ilmoth as the girl from the mound. She gave him the machines that have now gone silent. He had hoped to build a new Enclave and at last stop running.", "revelation"],
  ]);
  chapter(1, "occupation", "The stolen tower", "Ch. 8–14", [
    ["wine", "voice", "Esha pours", "On the water", "8 · Lyn, PT57–61, an awkward reconciliation",
      "Esha tries to draw Lyn and Nyr out over wine. The way Ilmoth’s voice reaches machines reminds them of the demon’s signal in the Ordwood fifteen years earlier. Esha offers to listen for news."],
    ["mother", "sight", "After a year", "Back at court", "8 · Lyn, PT62, Sara’s hesitation",
      "Lyn can see her daughter again after a year away. The child hesitates for an instant. The custom of letting relatives raise children offers Lyn a way to understand that pause."],
    ["fault", "thought", "A regret", "The way back", "9 · Nyr, PT64–65, Gorsaonnon and the quarrel",
      "Nyr identifies Sara’s father as Gorsaonnon. His own hostility to Lyn’s choice left his friend little chance of turning to him when her union broke down. Now he is the one withdrawing."],
    ["needle", "machine", "An exposed needle", "The tower door", "9 · Nyr, PT66–68, access already granted",
      "Nyr scarcely notices the extended needle on entering. Ilmoth has already given blood and won access to his systems. Once the door shuts, his orders alone cannot open it.", "revelation"],
    ["war", "thought", "A sister’s war", "Earlier reign", "10 · Lyn, PT70–71, the succession and the drone",
      "Lyn remembers Daimlesse succeeding their mother, then Melinesse’s challenge from Aenterland. Lyn found an old aerial drone and supplied reconnaissance during the fighting."],
    ["ceryon", "voice", "Remember Ceryon?", "Inside the tower", "11 · Sendra, PT76–80, the prisoner and the Enclave",
      "Sendra questions his captive about the horns he once took for a costume. He also makes Nyr confront what the response to a royal quarrel cost the people of Ceryon Enclave."],
    ["scale", "sight", "A white scale", "The barge", "12 · Lyn, PT81–82, Coast negotiations",
      "An embargo has pushed up the price of imports. Lyn meets Esha aboard a barge with Sara behind her. The gorget and the white scale identify the two friends as formal negotiators."],
    ["forge", "machine", "More machines", "The occupation", "13 · Nyr, PT84–89, the forge and the blood records",
      "Ilmoth imagines an army coming out of the tower’s forge. Nyr doubts the scale but accepts the danger. The needle at the gate has left him a record he can examine."],
    ["gloves", "machine", "Glass gloves", "Outside the tower", "14 · Sendra, PT92–95, contact and the drawn blade",
      "The gauntlets tell Sendra someone is there. Sara looks at them. He notices her mother too late to avoid Lyn’s sword. Even so, he warns the pair away from Ilmoth.", "discovery"],
  ]);
  chapter(1, "voices", "Who speaks?", "Ch. 15–17", [
    ["origin", "machine", "A local girl", "The test", "15 · Nyr, PT100–101, analysis of Ilmoth’s sample",
      "Ilmoth claims an ancient identity. Her genetic record instead places her among the present population of Sophos IV. Nyr asks about the things under her skin that she seems unable to acknowledge.", "revelation"],
    ["necklace", "voice", "A little voice", "In the tower", "15 · Nyr, PT102–104, the request through Sara’s necklace",
      "Lyn proposes a compromise. Nyr makes use of the link to Sara’s necklace to ask where she hears the little voice. For a moment the girl smiles as if this is a game."],
    ["orbit", "machine", "Contact above", "The threat", "15 · Nyr, PT105, the satellite responds",
      "Nyr feels Ilmoth establish contact with the satellite. Its most immediate power is the one he once used against the demon. Ilmoth offers Sendra the destruction of Lannesite.", "discovery"],
    ["memoryfire", "thought", "The old fire", "Lyn remembers", "16 · Lyn, PT106, the tower shakes",
      "Lyn remembers the weapon acting on the assumption that Nyr was dead. The same satellite that carried his messages could destroy his body to keep his technology from local hands."],
    ["gate", "sight", "A torn door", "The exit", "16 · Lyn, PT107–108, reversal at the threshold",
      "Lyn almost leads Sara outside into the oncoming workers. Sara shuts the gate. A machine pulls it bodily from the building, its connections trailing behind it.", "battle"],
    ["storiesfail", "thought", "Who is Ilmoth?", "Under siege", "17 · Nyr, PT113–114, the contradictory answers",
      "Nyr can contradict one account of Ilmoth’s past after another. He comes to think she believes all of them, stories assembled from local tradition and what she found in the tower."],
    ["many", "voice", "All at once", "Sara interrupts", "17 · Nyr, PT115, the grammar of Sara’s demand",
      "Ilmoth asks whose voice she hears. Sara demands an answer she can follow. The grammar tells Nyr that the child is addressing one thing speaking in many voices.", "revelation"],
    ["student", "voice", "Another story", "Nyr’s intervention", "17 · Nyr, PT118, the witch as a student",
      "Nyr switches to Lyn’s language and gives the witch a past as a pupil of the very Elder she challenges. A machine in need of direction and a human being in need of a story meet in his account."],
    ["stone", "machine", "Dead stone", "The jaws slow", "17 · Nyr, PT118–119, the last moving teeth",
      "Sara too has acquired a familiar. The nearest worker slows enough for individual teeth to come into view. Outside the others have stopped, and the tower itself has fallen silent.", "milestone"],
  ]);
  chapter(1, "everyone", "Everyone", "Ch. 18", [
    ["salvage", "machine", "Salvage", "The new laboratory", "18 · Everyone, Lyn, PT120–121, the move",
      "The laboratory offers more space than Nyr’s old home until he fills it with machinery salvaged from the tower. Stories have begun to divide his two apprentices into a good one and a bad one."],
    ["friend", "voice", "A friend again", "Before the marriage", "18 · Everyone, Lyn, PT121–122, the last time she was about to wed",
      "Nyr acknowledges that he was a poor friend when Lyn was preparing for her earlier marriage. He can see a difference between Sendra and Gorsaonnon."],
    ["peace", "sight", "Sealed scrolls", "Edmen", "18 · Everyone, Sendra and Lyn, PT122–124, Cantiresse at Edmen",
      "Edmen, Minian, Brackish Way and Telm belong to a confederation under Sendroth and Lynesse Regent. The terms address borders and the rights of the Coast. Cantiresse and Lyn embrace to seal the peace.", "convergence"],
    ["specimen", "thought", "Two hosts", "After the celebration", "18 · Everyone, Lyn, PT124, the laboratory lamps",
      "The sample under examination came from Ilmoth. The presence in Sara has stayed inside her. The girl values what it can tell her and will not discuss giving it up."],
    ["future", "voice", "No simple cure", "The last conversation", "18 · Everyone, Nyr, PT124–125, the question of purpose",
      "Nyr suspects the journey through the demon’s medium stripped these visitors of their original purpose. He cannot tell Lyn it was an attack. He cannot offer to take the presence out of her daughter."],
  ]);

  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function link(from, to, kind, label, note) {
    const a = byId[from], b = byId[to];
    return { from, to, kind, label, note, shortLabel: label, certainty: "inferred",
      locator: a.locator + " · " + b.locator, books: [...new Set([...a.books, ...b.books])],
      refs: [...new Set([...a.refs, ...b.refs])] };
  }
  const links = [
    link("tower", "again", "foreshadow", "The same view?", "The second sight of the tower recalls the first. The two viewing points may differ."),
    link("question", "compact", "causal", "A reply to Esha", "The compact answers Esha’s question before either woman reaches the door."),
    link("blood", "permission", "causal", "Admission", "Lyn experiences a test of ancestry. Nyr discovers that his own instruction permits the entry."),
    link("mistake", "refusal", "causal", "The wrong Regent", "As soon as the mistake about Astresse is clear, Lyn has to make a case for an intervention on her own account."),
    link("horns", "gorget", "causal", "Cover blown", "The assault makes Lyn reveal her rank. She turns that loss of anonymity into a public promise."),
    link("circle", "guide", "causal", "An offer", "The man who describes the source of the growth can lead Lyn back towards it."),
    link("wound", "field", "time-jump", "Lost interval", "Nyr learns the duration of his lapse from the satellite. His own perception cannot supply it."),
    link("drone", "teeth", "causal", "A target", "The drone locates a physical structure for the worker to try to remove."),
    link("choice", "beacon", "causal", "The incision", "Lyn’s blade lets Nyr get to the object he must leave at the arch."),
    link("court", "home", "retrograde", "The flight recalled", "The account returns from court to the question of how the companions got the Elder home."),
    link("beacon", "silent", "foreshadow", "Last position", "Only in Nyr’s final account can the reader identify the discarded object and understand the silence from orbit."),
    link("call", "rim", "causal", "A closer look", "After hearing about a door Sendra wants to see for himself."),
    link("metal", "touch", "convergence", "Metal by touch", "The report and the sensation agree about the metal. The break between them conceals the descent."),
    link("barrows", "legend", "foreshadow", "An old story", "One story about the mounds gives Kaille a name for what she sees below."),
    link("glow", "legend", "causal", "Light on six", "Increasing light lets Kaille see the six shapes that she identifies."),
    link("pupils", "weight", "causal", "The border", "The animals Allenesse draws around her work remind Nyr of things he would rather forget."),
    link("walls", "introduce", "causal", "After the breach", "Lannesite’s representative remains when the other delegates leave. Sendra brings her face to face with the witch."),
    link("duel", "cave", "causal", "Retreat", "The loss of his machines forces Sendra to rethink how he can realise his political ambition."),
    link("needle", "forge", "foreshadow", "A blood record", "Access to the tower leaves a sample in the archive, even after Nyr loses command of the place."),
    link("orbit", "memoryfire", "retrograde", "Earlier fire", "The orbital threat makes Lyn recall the earlier use of the weapon against the arch."),
    link("many", "student", "causal", "A new telling", "Sara’s question helps Nyr see how a story might give one purpose to different voices."),
    link("student", "stone", "convergence", "Silence", "Nyr tells the story of the apprentice as the machines slow to a stop. The passage leaves the mechanism uncertain."),
    link("specimen", "future", "causal", "What remains", "Lyn asks about the thing inside Sara. The specimen on Nyr’s table can tell them only so much."),
  ];
  const basis = "Count selected moments as the two books tell them. Each heading gives the chapter or range. The numbered scenes follow the speakers, including Lyn and Nyr’s two accounts in a single chapter.";
  const uncertainty = "Memories occupy the moment of recall. The break between the shaft and the slot hides the descent. The first classroom scene has no fixed time relative to the chamber. The intervals between sampled passages are unequal.";
  function tour(i, name, note, ...sections) {
    const group = events.filter(e => sections.includes(e.segment));
    const refs = [...new Set(group.flatMap(e => e.refs.map(r => library[i].indexOf(sources[r]))))];
    return { name, note, stops: group.map(e => e.name), refs, major: true };
  }
  const routes = [
    book(0, library[0], [
      tour(0, "Two climbs", "Lynesse · The child and the grown woman stop at different points. At the door a second conversation begins.", "memory", "climb", "summons"),
      tour(0, "A disputed mission", "Esha takes the high road and finds a ferry. Lyn makes a public promise on the strength of Nyr’s private concession.", "west"),
      tour(0, "Allwer’s return", "The guide takes the party back towards Farbourand. Nyr learns how to block the signal and how much he needs the others when he lets his own shield down.", "wood"),
      tour(0, "Where the beacon fell", "The arch, the flight and two accounts of the return explain why Nyr will no longer wait for a message from Earth.", "home"),
    ]),
    book(1, library[1], [
      tour(1, "From Sendra to Nyr", "A report becomes a sensation. A change of narrator brings a new use of the word magic.", "moor", "below", "lesson"),
      tour(1, "The two sorcerers", "A demonstration at Edmen brings Lyn face to face with the power behind Sendra. The Elder finds he needs his apprentice.", "uprising"),
      tour(1, "Lannesite and the Coast", "Old friends speak on the water as the political consequences of a family quarrel emerge on both sides of the tower door.", "occupation"),
      tour(1, "The child’s question", "Sara hears something the adults cannot follow. After the treaty at Edmen, her mother asks what will become of her.", "voices", "everyone"),
    ]),
  ];
  const jump = (a, b, note) => cut(byId[a].name, byId[b].name, note);
  return {
    id: "elder-race-timeline", name: "Before the answer", sources, note: basis + " " + uncertainty,
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Selected passages in reading order", cartouche: [285, 38],
      chronology: { basis, uncertainty, refs: [0, 1, 3, 4, 5, 8, 9] },
      scale: { segments, unit: "passage", xLeft: 151, xRight: 1365, breakGap: 9 },
      eras, axis: { ticks }, events, links,
      tracks: [
        { id: "thought", label: "In mind", sublabel: "Memory and belief", tint: "#6a456d" },
        { id: "voice", label: "Aloud", sublabel: "Questions and claims", tint: "#8c5d2a" },
        { id: "sight", label: "In sight", sublabel: "What the eye finds", tint: "#166260" },
        { id: "machine", label: "By machine", sublabel: "Tests, tools and signals", tint: "#385480" },
        { id: "sense", label: "Felt", sublabel: "Body and feeling", tint: "#a03128" },
      ],
    },
    passages: [
      jump("tower", "again", "Lynesse · The memory of the first ascent gives way to an evening two Storm-seasons later."),
      jump("bell", "quiet", dawn),
      jump("wait", "log", "The telling leaves the threshold for Nyr’s experience of waking."),
      jump("wound", "field", "The satellite clock gives Nyr a missing interval of almost two hours."),
      jump("court", "home", "At court Lyn remembers how Esha got the worker to carry them home."),
      jump("summons", "silent", "After the invitation Nyr recounts the loss of the satellite link."),
      jump("metal", "touch", descent),
      jump("move", "pupils", "The excerpt cuts from Sendra to Nyr. The lesson has no stated time relative to the chamber."),
      jump("introduce", "telm", "The account shifts from the meeting with Ilmoth to Nyr’s arrangements for his passage."),
      jump("needle", "war", "Lyn looks back to the succession and the war with Aenterland."),
      jump("orbit", "memoryfire", "The contact with the satellite brings back the fire Lyn saw on the flight from the arch."),
      jump("stone", "salvage", "Everyone opens in the new laboratory with the old tower already abandoned."),
    ],
    books: routes,
  };
}
publish(chronicle());

function voices() {
  const spec = [], references = {};
  let volume = 0;
  const mark = (mark, options) => spec.push({ mark, books: [novels[volume]], ...options });
  const caption = (x, y, text, size, style = "caption", tint = "ink") =>
    mark("text", { at: [x, y], text, size, style, tint });
  const rule = (points, tint, weight = 1, style = "solid") =>
    mark("rule", { points: points.map(p => p.map(K.round)), tint, weight, line: style });
  function card(id, box, title, text, size, tint, locator, note, refs = [volume], options = {}) {
    references[id] = { id, title, locator, note, refs };
    mark("card", { ...references[id], box, text, size, tint, ...options });
  }
  function connect(from, to, name, note, options = {}) {
    const a = references[from], b = references[to];
    mark("link", { id: from + "-" + to, from, to, name, note, arrow: "end", weight: 2,
      refs: [...new Set([...a.refs, ...b.refs])], locator: a.locator + " · " + b.locator, ...options });
  }
  const plain = { shape: "plain" };
  caption(269, 80, novels[0], 29, "heading", "red");
  caption(269, 122, "Who can call on the Elder?", 26);
  rule([[42, 158], [476, 158]], "red", 1.6);
  caption(174, 208, "The climb", 18, "heading");
  card("lyn", [58, 230, 232, 71], "Lynesse", "The compact holds", 32, "red",
    "Lynesse · Reply to Esha in the pass", "The queen’s fourth daughter invokes her family’s old agreement. The argument begins on the path, while the tower is still ahead.", [0, 2], { weight: 2.5 });
  card("esha", [58, 386, 232, 70], "Esha", "Will he let us in?", 36, "red",
    "Lynesse · The question at dawn", "Esha Free Mark asks the question that prompts the appeal to the compact. She hears Lynesse’s reply before they reach the door.", [0], { weight: 4 });
  connect("lyn", "esha", "An answer on the path", "Lynesse answers her companion. The BingeBooks sample reaches the door without giving Nyr any reply.",
    { tint: "red", weight: 5, label: "answers", size: 23 });
  // Two obligations converge on the same person. Leave the circle open at
  // the poles so that neither arrow runs across a word or over the rim.
  for (const [start, tint] of [[-75, "teal"], [105, "gold"]]) {
    for (const r of [108, 116]) rule(K.arc(498, 378, r + 15, r * 0.89, start, start + 150, 35), tint, r === 108 ? 3 : 1);
  }
  card("nyr", [384, 329, 228, 95], "Nyr", "Elder and anthropologist", 38, "ink",
    "Macmillan · Elder Race, Book Details, last two paragraphs", "Lynesse turns to a sorcerer for help against a demon. Nyr’s understanding of nature leaves no room for that explanation.", [2], plain);
  card("pact", [362, 199, 272, 63], "A family promise", "Help Lynesse’s people", 26, "gold",
    "Macmillan · Elder Race, Book Details, Lynesse · Ch. 2, Nyr’s greeting", "The family pact gives Lynesse a reason to seek help from the Elder in the tower. Nyr’s greeting shows why she can expect him to remember it. He takes her for her great-grandmother Astresse.", [2, 5]);
  card("orders", [362, 498, 272, 68], "His orders", "Stay out of local affairs", 28, "teal",
    "Macmillan · Elder Race, Book Details, final paragraph", "As an anthropologist Nyr has orders against intervention. They make the promise difficult to keep.", [2]);
  connect("pact", "nyr", "The family’s claim", "The tower’s occupant owes help under the agreement Lynesse invokes.", { tint: "gold", weight: 4 });
  connect("orders", "nyr", "The ban", "At the inn in chapter 6 he tells Lyn that a threat from outside the ordinary life of the society could warrant help. Her mother’s approval is beside the point.", { tint: "teal", weight: 4, refs: [2, 5], locator: "Ch. 6 · Nyr, the conversation at the inn before the attack" });
  card("exception", [44, 498, 259, 68], "A critic’s question", "Could help prevent interference?", 21, "violet",
    "Russ Allbery · Review, discussion of Nyr’s justification", "Allbery reads Nyr’s hope of stopping another misuse of machinery as a possible way to honour his orders. The account of the climb leaves this open.", [3], { line: "dashed" });
  connect("exception", "orders", "A possible exception", "Preventing outside interference could count as observing the rule. This is the reviewer’s reading.",
    { tint: "violet", line: "dashed" });

  rule([[42, 584], [655, 584]], "gold", 1.5);
  card("test", [44, 601, 257, 82], "Lyn at the door", "Blood proves descent", 25, "red",
    "Ch. 1 · Lynesse, the voice asking for proof", "Esha’s question gets an answer from the tower. Its unseen keeper tests the blood of Astresse’s descendant. The two women are inside before Nyr greets them.", [4]);
  card("return", [365, 601, 274, 82], "Esha’s word", "The worker takes them home", 25, "gold",
    "Ch. 17 · Lynesse, the failed commands · Ch. 18 · Nyr, the recording and the invitation, PT112–115",
    "Lyn’s demands fail. Esha finds the command that sends the worker home with Lyn and Nyr. Lyn talks her way back into the tower, where the systems can treat him. His later invitation includes Esha herself.", [5, 6]);
  connect("test", "return", "Who gets them in?", "In the first chapter the tower decides whether its visitors belong. At the end it is Esha who knows the word that will get the stricken Elder back to his own door.", { tint: "red", weight: 2.5 });
  volume = 1;
  caption(1125, 80, novels[1], 29, "heading", "teal");
  caption(1125, 122, "Who can vouch for the metal?", 26);
  rule([[924, 158], [1358, 158]], "teal", 1.6);
  rule([[700, 208], [700, 680]], "ink");
  caption(856, 208, "Voices", 18, "heading");
  caption(1210, 208, "Sendra", 18, "heading");
  card("irkon", [743, 230, 228, 68], "Irkon", "A hole, then a door", 28, "teal",
    "Sendra · Irkon’s disappearance", "Irkon’s words reach Sendra before Sendra reaches the rim. Blennardt looks down to confirm them.");
  card("rim", [1089, 230, 242, 68], "At the rim", "Roots and smooth walls", 27, "ink",
    "Sendra · Kaille brings him to the rim", "Sendra can now see the shaft. He estimates its size and sees where the turf gave way. Blennardt has yet to climb down.");
  connect("irkon", "rim", "A reason to look", "The announcement gets Sendra up on his elbows. Kaille helps him to the rim.",
    { line: "dashed", weight: 2.8, tint: "teal", label: "Door", size: 19, side: "above" });
  card("blennardt", [743, 315, 228, 68], "Blennardt", "From below, metal and open", 28, "teal",
    "Sendra · Blennardt’s second report", "Only after Sendra sees the shaft does Blennardt descend. From below she calls up that the door is metal and that it stands open.");
  card("sendra", [1089, 383, 242, 68], "By touch", "Metal at the slot", 32, "red",
    "Sendra · First paragraph after the scene break", "Sendra, Sendreth Brand-Mark and the former Sendr of the Enclave are one man. He can now feel the metal edge for himself. The door has already slid away.", [1], { weight: 4 });
  connect("blennardt", "sendra", "A report tested", "Blennardt gives the material first. Sendra’s hand confirms it after the break.",
    { tint: "teal", line: "dashed", weight: 2.8, via: [[1000, 417]], bend: "elbow" });
  caption(1210, 358, "Scene break", 18, "heading", "red");
  for (const x of [1090, 1319]) rule([[x - 6, 365], [x + 5, 338]], "red", 2.6);
  for (const s of [-1, 1]) {
    const x = 1210 + 140 * s;
    rule([[x - 21 * s, 374], [x, 374], [x, 387]], "red", 3.5);
    rule([[x, 440], [x, 462], [x - 21 * s, 462]], "red", 3.5);
  }
  caption(852, 432, "Sendra feels it later", 21, "caption", "red");
  rule([[744, 477], [1350, 477]], "ink");
  card("kaille", [739, 488, 239, 78], "Kaille", "Servants of Lucef?", 28, "teal",
    "Sendra · The legend in the illuminated chamber", "Kaille recognises the servants of Lucef Half-Elder in the curled forms. An old story has supplied a name.", [1], plain);
  card("six", [1089, 488, 242, 78], "Six still forms", "Something else moves", 25, "ink",
    "Sendra · Closing movement in the half-light", "The six remain still after a groan. The figure that steps into view remains unidentified when the story changes hands.", [1], plain);
  connect("kaille", "six", "The name from legend", "Kaille offers a name for the six. The movement in the half-light belongs to another presence.",
    { tint: "teal", label: "names", size: 20, line: "dashed", side: "above" });

  rule([[744, 584], [1350, 584]], "teal", 1.5);
  card("ilmoth", [738, 601, 244, 82], "Ilmoth", "The girl from the mound", 26, "teal",
    "Ch. 7 · Sendra, PT52, the cave · Ch. 15 · Nyr, PT100–101, the sample",
    "Sendra later supplies a name for the girl from the mound. Ilmoth gave him the machines. Her account of herself as an Elder comes up against the tower’s evidence that she is a local woman.", [7]);
  card("many", [1089, 601, 244, 82], "Sara hears", "One voice speaking in many", 25, "violet",
    "Ch. 17 · Nyr, PT115–118, Sara’s interruption · Ch. 18 · Everyone, PT124–125, the laboratory",
    "Nyr listens to the grammar of Sara’s complaint. She addresses a single speaker whose voices overlap. After the treaty her mother learns that Nyr cannot separate the child from the presence she has invited in.", [7]);
  connect("ilmoth", "many", "Two hosts", "Ilmoth wonders who is speaking. Sara asks for a clearer answer. Later, the thing in Nyr’s laboratory comes from Ilmoth while Sara still has her own familiar.", { tint: "violet", weight: 2.5, label: "voices", size: 17, side: "above" });

  // A new narrator, with no synchrony claimed between class and chamber.
  rule([[42, 707], [1358, 707]], "violet", 2.4);
  caption(279, 758, "Nyr’s classroom on Sophos IV", 20, "heading", "violet");
  card("children", [43, 791, 441, 107], "The Regent’s three children", "Osteg does sums, Allenesse draws, Erinesse writes", 25, "ink",
    "Nyr · Opening roll call and Allenesse’s border", "Osteg does sums. Allenesse surrounds equations with elaborate pictures. Erinesse answers letters. Nyr smiles, though the drawings disturb him.", [1], { shape: "page" });
  caption(731, 758, "The fourth pupil", 20, "heading", "violet");
  card("sara", [558, 791, 346, 107], "Sara, Lyn’s daughter", "She calls them incantations", 29, "violet",
    "Ch. 2 · Nyr, last pupil · Ch. 9 · Nyr, PT64, the earlier quarrel", "Saraesse Cousin-kin is eight by Earth reckoning. Nyr compares his feelings to a parent’s. He later names her father as Gorsaonnon and remembers the warning he gave Lyn before their estrangement.", [1, 7], { weight: 2.7 });
  card("ancestral", [1050, 736, 298, 80], "Ancestral machines", "Instructions in a chain", 24, "teal",
    "Nyr · Sara’s board, first system", "Nyr reads the girl’s incantations as logical steps for directing machinery her ancestors brought to Sophos IV.");
  card("second", [1050, 846, 298, 80], "Nyr’s people", "A second system of logic", 24, "gold",
    "Nyr · Sara’s board, second system", "Sara has also begun a harder, more flexible way to give instructions. Nyr attributes this one to his own people.");
  connect("sara", "ancestral", "What Sara writes", "The machines can follow the chains of instructions Sara is writing.", { tint: "teal", weight: 2.5 });
  connect("sara", "second", "What Sara has begun", "Nyr distinguishes the newer course of study from Sara’s work with ancestral machinery.", { tint: "gold", weight: 2.5 });
  return {
    id: "elder-race-voices", name: "Who hears?", sources: [sample, excerpt, publisher, review, ascent, spanish, elder, engines],
    note: "Follow the reply down to Esha. The circle beside her holds the man bound by two contrary duties. The dashed box gives a critic’s suggestion. On the right, dashed arrows carry other people’s words to the edge of what Sendra can verify. Below the thin rules, Esha finds a word for a machine and Sara hears a multitude speak as one. The lowest band returns to the classroom with Nyr.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 106], spec,
      subtitle: "The pact, the metal and the incantations" },
    books: [book(0, [sample, publisher, review, ascent, spanish, elder]), book(1, [excerpt, engines])],
  };
}
publish(voices());
