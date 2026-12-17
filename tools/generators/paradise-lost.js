// node tools/generators/paradise-lost.js [data/paradise-lost-...]
// Verse numbers count nonblank lines within each book of Gutenberg 26.
// The bridge belongs only to the late route. Its two ends recur on the board.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { plateLimit, renderThumbSVG } = require("../build");
const { compile } = require("../data");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { box, shape, line, ring, arc, times, group, smooth, round } = K;

const id = "paradise-lost", title = "Paradise Lost";
const sources = ["https://www.gutenberg.org/cache/epub/26/pg26.txt"];
// The shared link identifies the edition. The remaining entries point to
// the distinct primary passages behind the claims on each sheet.
const passages = (...entries) => [...sources, ...entries.map(s => "John Milton, Paradise Lost, Gutenberg 26, " + s)];
const common = { title, author: "John Milton", companion: id, category: "Literary & historical",
  preview: [0, 0, 1400, 960], sources };
const book = (limits, routes = []) => [{ title, limits, sources, routes }];
const cite = (locator, note) => ({ locator, note, refs: [0] });
const forecast = cite("II.1023–1033", "The narrator looks past the Fall. Sin and Death will pave Satan’s track so that spirits can come and go. Satan is still fighting his way across.");
const bridge = cite("X.301–350", "Sin and Death secure the bridge with chains and pins at the very spot where Satan first landed. Coming back, he meets them at the edge of Chaos.");
const back = cite("X.410–420", "Sin and Death head for Earth. Satan goes the other way, down the causeway and through the gates they have left wide open.");
const drop = cite("II.927–942", "The smoke gives way under Satan. His wings beat uselessly until a fiery cloud flings him up again. He has to tread and fly by turns.");
const landing = cite("II.1047–1055 · III.419–431", "What looked as small as a star now seems a continent underfoot. Satan walks on the outer shell that keeps Chaos from the lights within.");
const council = cite("II.426–472", "After the silence Satan reserves the journey for himself. The narrator explains why he rises so fast. A rival could earn credit merely by offering to go.");
const open = cite("II.871–889", "Sin lifts the portcullis and turns the key. She can open the doors but has no power to shut them again.");
const directions = cite("II.959–967, 988–1013", "Night sits beside Chaos. Chaos points Satan toward the world that now hangs over his dominion, hoping for ruin in return.");
const divide = cite("IX.374–388", "Adam has warned Eve. She withdraws her hand from his and goes to work alone. Neither has yet eaten.");
const eat = cite("IX.780–787", "Eve plucks and eats. Earth feels the wound. The serpent slips away before Adam comes.");
const join = cite("IX.996–1004", "Eve gives Adam the fruit. He eats knowing what he does, and Earth groans a second time.");

// A section from the battlements to the lake. Angels see the globe from
// outside before the reader sees any of the stars on its inner face.
function section() {
  const witnesses = passages(
    "I.44–58, 280–301, 670–731, 752–798 · The lake, Mammon’s mine, the casting cells and the hall",
    "II.1–7, 426–472, 570–628, 645–649, 871–889, 927–967, 988–1055 · Council, rivers of Hell, gate and unbridged Chaos",
    "III.419–431, 501–544, 563–575, 637–743 · The shell, retractable stair, sun and Niphates",
    "IV.131–183, 194–246, 539–555, 690–710, 776–820, 861–871 · The garden, cliffs and watch",
    "V.219–246, 247–301, 356–391, 580–615, 755–767, 896–907 · Raphael’s visit and Abdiel’s dissent",
    "VI.1–41, 66–96, 181–199, 833–879 · Battle, breach and nine days falling",
    "VII.192–243, 544–594 · The open gates, creation and the ascent through the stars",
    "VIII.159–170, 229–246, 636–653 · The limits of astronomy, Raphael’s patrol and farewell",
    "IX.53–75, 179–191, 412–438, 575–578, 625–653, 780–787 · The submerged river, the roses and the forbidden tree",
    "X.282–350, 384–422 · Building at the gates and the way back",
    "XI.97–125, 203–225, 357–380 · Michael’s orders and Adam’s ascent",
    "XII.575–608, 624–649 · The return to the bower and the eastward descent");
  const anchors = {
    lake: [164, 847], council: [704, 839], gate: [372, 704],
    void: [407, 560], throne: [544, 407], wall: [848, 311],
    sun: [942, 407], peak: [1089, 413], garden: [1195, 458],
    north: [115, 87], field: [251, 84], mount: [382, 79], breach: [278, 119],
    deep: [286, 367], portal: [790, 103], stair: [916, 237],
    waters: [693, 404], rim: [818, 425],
    mine: [443, 790], cells: [521, 868], mould: [648, 921],
    west: [958, 829], bower: [1024, 820], roses: [1096, 840], hill: [1086, 745],
    life: [1176, 738], stream: [964, 902], spring: [1150, 837], tree: [1206, 829], east: [1275, 820], plain: [1347, 891],
    fires: [692, 650], ford: [737, 640], ice: [787, 648],
    smoke: [356, 475], rebound: [468, 443], dawn: [700, 269],
  };
  const { council: hall, gate, wall, sun, peak, garden } = anchors;
  const names = { lake: "Burning lake", council: "Pandemonium", gate: "Gates of Hell", void: "The sudden drop",
    throne: "Chaos and Night", wall: "Outer wall", sun: "Sun", peak: "Niphates", garden: "Garden in Eden",
    north: "Northern towers", field: "The two hosts", mount: "Holy mount", breach: "Crystal wall",
    deep: "The abyss", portal: "Gate of Heaven", stair: "Golden stair",
    waters: "Troubled waves", rim: "World’s bounds",
    fires: "Fire beds", ford: "Lethe", ice: "Ice",
    mine: "Mammon’s mine", cells: "Casting cells", mould: "The mould",
    west: "West watch", bower: "The bower", roses: "Roses", hill: "Highest hill",
    life: "Tree of life", stream: "Tigris", spring: "Fountain", tree: "Tree of knowledge", east: "Eastern gate", plain: "Plain" };
  const offsets = { lake: [0, 48], council: [0, 53], gate: [0, 44], void: [56, -55],
    throne: [49, 54], wall: [-24, -58], sun: [0, 65], peak: [-14, 65], garden: [0, 33],
    north: [0, 27], field: [0, -42], mount: [0, 29], breach: [0, 23],
    deep: [0, 23], portal: [-57, -48], stair: [0, -49],
    waters: [0, 27], rim: [-18, -56],
    fires: [0, 44], ford: [0, -53], ice: [0, 46],
    mine: [39, 0], cells: [0, 28], mould: [0, 21],
    west: [0, 28], bower: [0, -55], roses: [0, 22], hill: [0, -18],
    life: [0, -9], stream: [18, 20], spring: [0, 43], tree: [8, -60], east: [0, -77], plain: [-4, 24] };
  const settlements = Object.fromEntries(Object.entries(names).map(([key, name]) =>
    [name, { at: anchors[key], offset: offsets[key], kind: "illustrated", major: true }]));
  const leg = (from, to, via, mode = "air") => ({ from: names[from], to: names[to], via, mode });
  const walk = (from, to, via) => ({ from: names[from], to: names[to], via });
  const paths = [
    { from: names.lake, to: names.council, directed: true,
      break: "I.283–301, 752–798 · Satan walks to the shore. The poem turns to the host and the building of the hall before the council meets." },
    leg("council", "gate", [[618, 807], [496, 782], [442, 743]]),
    leg("gate", "void", [[349, 640], [326, 574], anchors.smoke, [396, 447]]),
    leg("void", "throne", [anchors.rebound, [485, 476], [526, 470], [511, 435]]),
    leg("throne", "wall", [[588, 368], [607, 303], [660, 324], anchors.dawn, [752, 279]]),
    walk("wall", "stair", [[864, 282], [887, 259]]),
    leg("stair", "sun", [[923, 275], [906, 343]]),
    leg("sun", "peak", [[983, 381], [1033, 410], [1052, 447]]),
    leg("peak", "garden", [[1134, 434], [1164, 412]]),
    // The builders follow the outward track. One reversible land leg
    // lets Satan come back over exactly the bridge they have just laid.
    leg("gate", "wall", [[398, 603], [435, 491], [550, 359], [684, 300], [768, 288]], "land"),
    // Inset footpaths and the production of the hall use the map’s
    // default surface. Only the cosmic causeway has a named road mode.
    walk("mine", "cells", [[478, 837], [502, 839]]),
    walk("cells", "mould", [[550, 892], [595, 907]]),
    walk("mould", "council", [[696, 913], [711, 877]]),
    leg("north", "mount", [[176, 27], [311, 32]]),
    leg("mount", "field", [[341, 67], [313, 76]]),
    leg("field", "breach", [[262, 98]]),
    leg("breach", "deep", [[307, 181], [281, 264]]),
    leg("deep", "lake", [[306, 463], [245, 633], [163, 742]]),
    leg("portal", "waters", [[759, 178], [707, 281], [678, 350]]),
    leg("waters", "rim", [[738, 390], [781, 413]]),
    leg("rim", "portal", [[802, 326], [830, 237], [799, 149]]),
    leg("mount", "portal", [[461, 43], [673, 64], [747, 85]]),
    leg("portal", "garden", [[899, 166], [1097, 289], [1166, 357]]),
    { from: names.garden, to: names.life, directed: true,
      break: "IV.178–183, 194–200 · Change of scale from the globe to Satan’s perch in the enlarged garden." },
    { from: names.garden, to: names.east, directed: true,
      break: "V.260–276 · Change of scale. Find Raphael on the eastern cliff in the enlarged garden." },
    walk("east", "bower", [[1249, 845], [1179, 850], [1113, 818], [1062, 829]]),
    walk("bower", "west", [[995, 828], [981, 824]]),
    leg("stream", "spring", [[1008, 898], [1104, 900], [1144, 872]], "river"),
    walk("spring", "roses", [[1134, 848], [1116, 837]]),
    walk("roses", "tree", [[1113, 822], [1148, 815], [1182, 832]]),
    walk("bower", "hill", [[1043, 802], [1056, 774]]),
    walk("east", "plain", [[1309, 843], [1303, 861], [1322, 881]]),
    walk("fires", "ford", [[709, 636], [720, 639]]),
    walk("ford", "ice", [[754, 637], [775, 639]]),
  ];
  const rock = (pts, tint, hatch) => shape(pts, "foundation", tint, hatch);
  const fill = (pts, tint) => shape(pts, "interior", tint);
  const disk = (x, y, r, tint) => fill(ring(x, y, r, r, 60), tint);
  const gold = "#efc364", slate = "#615a68", cream = "#fff2c5";
  const heaven = [
    fill(box(0, 0, 1400, 110), "#f2d9a0"),
    times(7, i => {
      const x = 847 + i * 85, h = [53, 39, 70, 58][i % 4];
      return [fill(box(x, 105 - h, 26, h), "#b7cbd3"),
        K.battlement(x - 2, 105 - h, 30, { n: 3, h: 6, tint: "#8aabbe" }),
        times(2, j => fill(K.opening(x + 5 + j * 10, 112 - h, 6, 15), "#69849b"))];
    }),
    K.battlement(0, 103, 1400, { n: 62, h: 10, tint: "#91abc0" }),
    fill(box(0, 103, 1400, 16), "#96b5cd"), fill(box(0, 119, 1400, 6), gold),
    // V.755–767, VI.15–27, 856–879. The rival peaks frame a field
    // where the armies meet. The crystal wall closes after the rout.
    rock([[20, 99], [46, 80], [103, 58], [149, 72], [181, 103]], "#9c948a"),
    times(3, i => {
      const x = 65 + i * 39, y = i === 1 ? 42 : 51;
      return [fill(box(x - 11, y, 22, 87 - y), "#a1b8c5"),
        fill([[x - 17, y], [x, y - 20], [x + 17, y]], gold),
        K.window(x - 5, y + 4, 10, 16, { tint: cream })];
    }),
    rock([[312, 102], [333, 81], [383, 61], [423, 75], [452, 103]], "#cca063"),
    F.throne(382, 76, { scale: 1.65, tint: "#c89132", cloth: cream }),
    [-1, 1].map(d => times(4, i => {
      const x = 251 + d * (12 + i * 14), y = 90 + (i % 2) * 5;
      return [line([[x, y], [x - d * 7, y - 35]], 1.2),
        fill([[x - d * 7, y - 35], [x - d * 12, y - 23], [x - d * 5, y - 25]], gold),
        shape(ring(x, y - 8, 7, 10, 10), "metal", d === 1 ? "#88adbc" : "#bc7448")];
    })),
    // III.501–527. The stairs can be withdrawn. This view shows
    // them down, with the light of the opening below the last step.
    K.arch(746, 30, 88, 82, { tint: gold }), K.arch(757, 36, 66, 72, { tint: "#81acb9" }),
    K.arch(766, 46, 48, 79, { tint: cream }),
    [-1, 1].map(d => K.column(790 + d * 37, 60, 10, 53, gold)),
    // III.505–510 and V.253–256. Jewels on the arch and gold hinges
    // distinguish Heaven’s self-opening portal from the doors of Hell.
    arc(790, 64, 29, 23, 184, 356, 8).map(([x, y], i) =>
      fill([[x - 3, y], [x, y - 4], [x + 3, y], [x, y + 4]], [cream, "#8ad8d3", "#ffd797"][i % 3])),
    [-1, 1].map(d => {
      const x = 790 + d * 24;
      return [
        fill([[x, 65], [x - 6 * d, 68], [x - 6 * d, 113], [x, 118]], "#c28c49"),
        times(2, i => {
          const y = 74 + i * 29;
          return [shape(box(x - d * 1 - 4, y, 8, 2.5), "metal", gold),
            fill(K.opening(x - 1.5, y - 3, 3, 8), cream)];
        }),
      ];
    }),
    K.stairs(791, 237, 125, 112, 13, { tint: gold, flip: true, solid: false }),
    fill(ring(916, 237, 23, 8, 24), cream),
  ];
  // Curled wakes, fragments and opposed currents give Chaos no horizon.
  function current(x, y, rx, ry, start, turn) {
    return times(5, i => {
      const f = i * 0.07;
      const wind = times(42, j => {
        const a = K.rad(start + turn * j / 41), s = 0.17 + j / 41 - f * j / 41;
        return [x + rx * s * Math.cos(a), y + ry * s * Math.sin(a)];
      });
      return line(wind, i ? 0.7 : 2, "guide", i > 2 ? 1.4 : 1);
    });
  }
  const chaos = [
    fill(box(0, 125, 1400, 835), "#afa8a3"),
    current(686, 383, 56, 29, 102, 359),
    current(207, 647, 219, 133, 65, 400),
    current(1343, 551, 112, 104, -100, -330),
    current(1340, 223, 114, 90, 65, 368),
    [[62, 549], [206, 593], [232, 621], [615, 474], [754, 482], [688, 505],
      [279, 589], [275, 540], [628, 192], [735, 237], [1333, 365], [1358, 411],
      [1275, 627], [1212, 686], [886, 660]].map(([x, y], i) =>
      rock(K.rough(ring(x, y, 4 + i % 5 * 2, 4 + i % 4, 5), { amp: 2, seed: i }), i % 2 ? slate : "#dfcaa5")),
    K.cloud(340, 604, 82, 20, "#d4b49e"), K.cloud(387, 568, 89, 17, "#be8165"),
    F.fire(394, 559, { scale: 3.8, logs: false }),
    fill([[469, 364], [544, 328], [619, 364], [585, 372], [502, 372]], slate),
    fill(box(490, 370, 108, 42), "#837787"), F.throne(535, 412, { scale: 1.8 }),
    F.throne(558, 412, { scale: 1.8 }), [-1, 1].map(d => K.column(544 + d * 50, 363, 5, 50)),
  ];
  // Sizes and angles here describe inclusion alone. No orbit is drawn.
  const cx = 1050, cy = 425, radius = Math.round(K.dist(wall, [cx, cy]));
  const world = [
    disk(cx, cy, radius, slate), disk(cx, cy, radius - 8, gold), disk(cx, cy, radius - 13, "#b7cbd4"),
    times(6, i => [shape(ring(cx, 128 + 12 * i, i % 2 ? 4 : 11, 12, 12), "metal", gold),
      i % 2 === 0 && fill(ring(cx, 128 + 12 * i, 6, 7, 10), "#998875")]),
    times(33, i => {
      const a = i * 2.39996, r = 175 + 31 * Math.sin(43 * i);
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      return fill(times(8, j => [x + (j % 2 ? 1.8 : 4) * Math.cos(j * Math.PI / 4),
        y + (j % 2 ? 1.8 : 6) * Math.sin(j * Math.PI / 4)]), cream);
    }),
    times(20, i => {
      const a = i * Math.PI / 10;
      const ray = (r, d) => [sun[0] + r * Math.cos(a + d), sun[1] + r * Math.sin(a + d)];
      return fill([ray(25, -0.14), ray(i % 2 ? 44 : 54, 0), ray(25, 0.14)], gold);
    }),
    disk(...sun, 31, gold), disk(...sun, 24, cream),
    disk(1132, 451, 105, "#799c94"), disk(1132, 451, 99, "#c6d2b9"),
    rock([[1036, 469], [1060, 441], peak, [1106, 445], [1136, 460], [1165, 448], garden, [1217, 452], [1211, 466],
      [1160, 477], [1132, 465], [1091, 477]], "#9e916c"),
    F.tree(1189, 456, { scale: 1.25, seed: 7 }), F.tree(1206, 456, { scale: 0.67, seed: 13 }),
    F.tree(1171, 454, { kind: "bush" }),
  ];
  const ground = K.rough([[0, 747], [115, 764], [176, 731], [279, 774], [372, 720], [527, 782],
    [602, 758], [822, 746], [1002, 715], [1155, 752], [1262, 710], [1400, 751]], { amp: 15, closed: false });
  const hell = [
    rock([...ground, [1400, 960], [0, 960]], "#9e7767", "diagonal"),
    [0, 1, 2].map(i => {
      const y = 839 + i * 26;
      return shape([...K.rough([[0, y], [88, y - 21], [152, y], [260, y - 17], [342, y + 11], [470, y + 18]],
        { amp: 12, closed: false, seed: i }), [555, 960], [0, 960]], "water", ["#bd6448", "#d48246", "#e9a051"][i], "wave");
    }),
    times(19, i => F.fire(18 + i * 22, 844 + (i % 4) * 5, { scale: 3 + (i * 7 % 5), logs: false })),
    // Nine leaves in three materials, pulled apart to expose the mouth.
    times(9, i => {
      const w = 188 - i * 15;
      return shape(K.opening(gate[0] - w / 2, gate[1] - 36 - w * 0.35, w, 62 + w * 0.35),
        "metal", ["#d1a759", "#77747d", "#51434a"][Math.floor(i / 3)]);
    }),
    fill(K.opening(gate[0] - 22, gate[1] - 42, 44, 68), "#f6ac56"),
    [-1, 1].map(d => F.fire(gate[0] + d * 73, 715, { scale: 7, logs: false })),
    // I.670–727. The mountain yields ore. The lake supplies heat
    // under the cells, which feed the hollow mould beneath the hall.
    rock([[399, 821], [417, 781], [439, 753], [462, 759], [496, 805], [519, 823]], "#734739"),
    F.fire(448, 756, { scale: 4.6, logs: false }),
    K.arch(428, 773, 30, 30, { tint: "#3b302e" }),
    times(3, i => fill(K.ribbon([[461 + i * 7, 777 + i * 8], [449 + i * 7, 791 + i * 7]], 3), gold)),
    fill(K.ribbon([[366, 872], [434, 888], [482, 882], [553, 887]], 9), "#e89537"),
    times(3, i => {
      const x = 477 + i * 31;
      return [K.arch(x, 841, 27, 42, { tint: "#544047" }), F.fire(x + 13, 881, { scale: 2.2, logs: false }),
        fill([[x + 3, 857], [x + 23, 857], [x + 19, 866], [x + 7, 866]], gold)];
    }),
    fill(K.ribbon([[564, 861], [582, 901], [614, 918], [780, 918]], 8), gold),
    times(5, i => fill(box(611 + i * 41, 903, 9, 17), gold)),
    // I.713–731, 789–798 and II.1–7. Open the central bay to show the
    // seats of the conclave, the hanging lamps and the smaller crowd.
    fill(box(hall[0] - 104, 782, 208, 72), "#56444a"),
    K.arch(682, 789, 44, 65, { tint: "#3c303e" }),
    F.throne(704, 848, { scale: 1.12, tint: gold, cloth: "#a84031" }),
    [-1, 1].map(d => {
      const x = 704 + d * 19;
      return [
        shape([[x, 792], [x - d * 5, 800], [x - d * 5, 848], [x, 854]], "metal", "#e0984a"),
        times(2, i => fill(box(x - 2.5 * d - 1.5, 803 + i * 22, 3, 17), "#8f5331")),
        times(3, i => {
          const seat = 704 + d * (36 + i * 24);
          return [F.throne(seat, 845, { scale: 0.52, steps: 0, cloth: "#893c29", tint: gold }),
            F.crowd(seat + 1, 853, { w: 16, n: 4, scale: 0.8, tint: "#39292e", seed: i + 4 }),
            line([[seat, 786], [seat, 799]], 1),
            F.fire(seat, 808, { scale: 1.55, logs: false }),
            shape([[seat - 5.5, 807], [seat + 5.5, 807], [seat + 2, 811], [seat - 2, 811]], "metal", gold)];
        }),
      ];
    }),
    times(9, i => i !== 4 && K.column(hall[0] - 96 + i * 24, 782, 12, 75, "#e5bb70")),
    fill([[584, 777], [704, 733], [824, 777]], gold),
    fill([[609, 773], [704, 739], [799, 773]], "#bb7640"),
    // Fretted roof, cornice, reliefs and golden architrave.
    times(9, i => {
      const x = 624 + i * 20, h = 28 - Math.abs(704 - x) * 0.3;
      return fill([[x - 9, 770], [x, 770 - h], [x + 9, 770], [x, 770 - h / 2]], gold);
    }),
    fill(box(590, 776, 228, 10), "#9b602e"),
    fill(box(586, 774, 236, 3), gold), fill(box(592, 785, 224, 4), gold),
    times(9, i => shape(ring(608 + i * 24, 781, 6, 3.5, 10), "metal", "#f8cf75")),
    times(3, i => fill(box(594 - i * 8, 856 + i * 6, 220 + i * 16, 6), "#d7b16d")),
  ];
  // Keep a faint engraving of the interrupted effort on the static plate,
  // never a solid line that could be mistaken for the later bridge.
  const effort = paths.slice(2, 5).map(p => {
    const path = smooth([settlements[p.from].at, ...p.via, settlements[p.to].at], 12);
    return path.slice(1).map((q, i) => i % 2 === 0 && fill(K.ribbon([path[i], q], 4), "#806237"));
  });
  const key = [disk(148, 317, 18, "#8d4835"), disk(148, 317, 13, "#afa8a3"),
    shape(ring(148, 441, 18, 18, 40), "metal", "#8d4835", "cross"), line([[148, 385], [148, 407]], 1.5)];
  // IV.131–150, 194–246, 539–554, 690–710. An enlarged section
  // within the ruled inset. The river runs under the raised garden.
  const stream = pts => shape(K.ribbon(smooth(pts, 9), 7), "water", "#6ba6b5");
  const eden = [
    fill(box(916, 670, 462, 267), "#825737"), fill(box(921, 675, 452, 257), "#f8e8c0"),
    fill(box(926, 680, 442, 247), "#d5dfc5"),
    rock([[927, 902], [951, 845], [973, 805], [1014, 813], [1040, 792], anchors.hill, [1109, 768],
      [1132, 821], [1176, 817], [1205, 826], [1241, 814], [1275, 807], [1297, 816], [1324, 885],
      [1367, 893], [1367, 926], [927, 926]], "#afaf79"),
    fill([[929, 898], [972, 855], [1022, 830], [1094, 846], [1170, 829], [1248, 842],
      [1306, 875], [1366, 906], [1366, 925], [929, 925]], "#c0a077"),
    stream([[931, 910], anchors.stream, [1008, 898], [1104, 900], [1191, 889], [1288, 896], [1363, 900]]),
    stream([[1104, 900], [1144, 872], anchors.spring, [1173, 849], [1224, 844], [1288, 896]]),
    fill(ring(...anchors.spring, 13, 5, 16), "#78b1c1"),
    times(3, i => line(smooth([[1149, 835], [1146 + 4 * i, 822 - i % 2 * 6], [1141 + 9 * i, 833]], 3), 1, "guide")),
    // Different heights of thicket exclude a direct approach.
    [[950, 849, 45], [967, 832, 55], [980, 820, 48], [995, 822, 60], [1046, 811, 43],
      [1121, 824, 42], [1236, 821, 44], [1307, 851, 46], [1324, 887, 52]].map(([x, y, h], i) =>
      F.tree(x, y, { kind: ["pine", "oak", "palm"][i % 3], seed: i * 3, h })),
    F.tree(1176, 826, { h: 97, tint: "#83974a" }), F.tree(1206, 829, { h: 53, seed: 11, tint: "#b48c3e" }),
    // IV.194–201, 218–222. The black silhouette recalls the
    // cormorant comparison. Both fruit and leaves grow below it.
    line([[1140, 747], [1148, 748], [1158, 755]], 1.4),
    fill([[1150, 745], [1138, 749], [1142, 744], [1141, 736], [1143, 732], [1146, 732], [1151, 735],
      [1145, 735], [1145, 739], [1151, 740], [1154, 745], [1159, 748]], "#322735"),
    [[1153, 768], [1167, 749], [1175, 778], [1189, 759], [1198, 769], [1202, 801], [1214, 792]].map(([x, y], i) =>
      [line([[x, y], [x + 1, y - 8]], 0.9),
        fill(smooth([[x, y - 4], [x - 5, y - 3], [x - 4, y + 3], [x, y + 5], [x + 4, y + 3], [x + 5, y - 3]], 3, true),
          i < 5 ? "#f6cf54" : "#d45e3b")]),
    K.arch(1000, 784, 48, 40, { tint: "#60734d" }), K.arch(1009, 796, 30, 27, { tint: "#423f31" }),
    times(6, i => F.tree(1001 + i * 9, 799 - 10 * Math.sin(i * Math.PI / 5),
      { kind: "bush", h: 14, seed: i, tint: i % 2 ? "#627948" : "#758d5b" })),
    times(5, i => F.tree(1063 + i * 12, 828 + Math.min(i, 3) * 4, { kind: "bush", seed: i, h: 18, tint: i % 2 ? "#b9685b" : "#816350" })),
    [-1, 1].map(d => F.rock(1275 + d * 21, 820, { w: 27, h: 55, tint: "#e8dcb7", seed: d + 5 })),
    K.arch(1254, 768, 42, 53, { tint: "#f2e7c7" }), K.arch(1263, 777, 24, 44, { tint: "#958779" }),
    // IV.690–710, IX.425–431. A floral bed inside the bower, and a
    // separate bed of rose bushes where Eve props up the flowers.
    fill(smooth([[1011, 821], [1015, 816], [1020, 817], [1033, 816], [1037, 821]], 4, true), "#e3bb85"),
    [[1005, 808], [1042, 814], [1063, 810], [1076, 815], [1092, 811], [1100, 821], [1112, 815]].map(([x, y], i) => {
      const root = i < 2 ? 822 : 823 + i * 2;
      return [
        fill(K.ribbon(smooth([[x - 2, root], [x + 2, y + 6], [x, y]], 5), 1.7, 1), "#485e33"),
        fill([[x, y + 9], [x - 6, y + 5], [x - 3, y + 10], [x + 1, y + 11]], "#91a659"),
        fill(times(12, j => {
          const r = j % 2 ? 3 : 5;
          return [x + r * Math.cos(j * Math.PI / 6), y + r * Math.sin(j * Math.PI / 6)];
        }), ["#edd0a6", "#aa6a8d", "#c25750", "#eab273"][i % 4]),
      ];
    }),
    // IV.539–554. A guard’s equipment hangs by the alabaster cliff.
    [-1, 1].map(d => {
      const x = 1275 + d * 24;
      return [
        line([[x - 5 * d, 816], [x + 5 * d, 785]], 1.3),
        fill([[x + 2 * d, 786], [x + 7 * d, 778], [x + 8 * d, 788]], gold),
        shape(ring(x, 802, 7, 10, 10), "metal", "#a7bec1"),
        fill([[x, 795], [x + 4, 802], [x, 809], [x - 4, 802]], gold),
      ];
    }),
    fill(K.ribbon([[1275, 820], [1309, 843], [1303, 861], [1322, 881], anchors.plain], 5), cream),
  ];
  // II.570–628. The explorers head four ways along separate banks. Lethe lies
  // far from these rivers. Only the second panel shows a single journey.
  const tributary = (points, tint) => shape(K.ribbon(smooth(points, 5), 4, 10), "water", tint);
  const farBank = smooth([[752, 554], [759, 575], [737, 593], [750, 610], [745, 628],
    [732, 647], [751, 665], [740, 683], [747, 698]], 4);
  const rivers = K.place(group(
    fill(box(490, 518, 350, 195), "#825737"), fill(box(495, 523, 340, 185), "#f8e8c0"),
    fill(box(500, 528, 330, 175), "#d1b191"),
    fill(box(670, 553, 158, 148), "#ac9992"),
    // The four tributaries converge at the same lake seen below the gates.
    rock(K.rough([[503, 568], [536, 583], [550, 617], [520, 654], [502, 652]],
      { amp: 6, seed: 19 }), "#967060"),
    rock(K.rough([[661, 564], [622, 580], [615, 620], [631, 673], [660, 656]],
      { amp: 7, seed: 11 }), "#996b56"),
    tributary([[512, 575], [524, 588], [545, 585], [561, 604], [579, 621]], "#6e5362"),
    tributary([[652, 575], [630, 598], [616, 595], [609, 611], [587, 621]], "#494955"),
    tributary([[509, 667], [529, 650], [546, 655], [555, 642], [581, 625]], "#5f8092"),
    tributary([[657, 663], [636, 665], [621, 643], [603, 641], [585, 626]], "#dc623d"),
    shape(K.rough(ring(581, 623, 34, 17, 12), { amp: 5, seed: 11 }), "water", "#bf5731", "wave"),
    times(5, i => F.fire(561 + i * 10, 626 + i % 2 * 4, { scale: [1.7, 2.3, 3.7, 2.4, 1.8][i], logs: false })),
    F.fire(636, 665, { scale: 2.1, logs: false }),
    F.cave(521, 631, { w: 29, h: 22, rim: "#704f46", tint: "#473b3d" }),
    F.cave(643, 637, { w: 24, h: 17, rim: "#704f46", tint: "#473b3d" }),
    // Beyond the break the same water must be crossed in both directions.
    fill([...farBank, [828, 698], [828, 554]], "#bfd0d1"),
    shape(K.ribbon(farBank, 13, 9), "water", "#759baa"),
    line(K.offset(farBank, -2), 0.5, "guide", 1.6),
    [[697, 648, 40, 63], [717, 653, 31, 48], [681, 653, 20, 45]].map(([x, y, w, h], i) =>
      F.rock(x, y, { w, h, tint: "#8a574b", seed: i + 41 })),
    shape(K.rough([[675, 645], [699, 637], [723, 646], [718, 657], [677, 657]],
      { amp: 3, seed: 10 }), "water", "#d75532", "wave"),
    times(5, i => F.fire(681 + i * 9, 649 + i % 2 * 5, { scale: [2.8, 3.3, 4.6, 2.1, 3.4][i], logs: false })),
    // The narrator likens the accumulated hail to fallen masonry.
    [[773, 646, 31, 41], [798, 654, 40, 72], [817, 656, 16, 52]].map(([x, y, w, h], i) =>
      F.rock(x, y, { w, h, tint: "#91b1c2", seed: i + 13 })),
    rock(K.rough([[758, 645], [775, 636], [790, 641], [801, 632], [825, 640], [825, 657], [761, 657]],
      { amp: 5, seed: 26 }), "#f6f4df"),
    [[774, 649], [803, 646], [814, 650], [789, 652]].map(([x, y], i) =>
      F.rock(x, y, { w: 13, h: i % 2 ? 9 : 13, seed: i + 6, tint: "#d4e1e1" })),
  ), -8, 12);
  const titles = {
    "Rivers of Hell": [657, 560, 0, 19, "tier"],
    "Styx": [524, 583, 0, 16, "chamber"], "Acheron": [617, 583, 0, 16, "chamber"],
    "Cocytus": [526, 700, 0, 16, "chamber"], "Phlegeton": [615, 700, 0, 16, "chamber"],
    "Heaven": [592, 75, 0, 27, "region"],
    "Chaos": [154, 213, 0, 43, "polity"], "Two crossings": [154, 260, 0, 21, "tier"],
    "II · The forecast": [148, 365, 0, 22, "chamber"], "X · The bridge": [148, 489, 0, 22, "chamber"],
    "The created world": [1050, 310, 0, 23, "tier"], "Earth": [1132, 526, 0, 19, "chamber"],
    "Hell": [858, 847, 0, 30, "polity"], "The gate stays open": [145, 692, 0, 20, "chamber"],
    "Eden enlarged": [1147, 708, 0, 19, "tier"],
  };
  const visit = (key, route, label, passage, links) => ({
    id: route + "/" + key, place: names[key], label, ...passage, links,
  });
  const event = (label, key) => ({ label, hash: "#" + id + "-timeline?event=" + key });
  const item = (label, key) => ({ label, hash: "#" + id + "-bridge?item=" + key });
  const route = (name, time, note, visits, tint) => ({
    name, time, note, visits, tint, stops: visits.map(v => v.place), refs: [0], major: true,
  });
  const routes = [
    route("Satan alone", "I–IV", "Follow the uneven flight from the open gates. Even after the narrator mentions a road, Satan still needs his wings.", [
      visit("lake", "flight", "After the fall", cite("I.44–58, 280–301", "Satan and his host lie stunned in fire. He uses his spear for support on the way to the shore."), [event("Nine days at rest", "lake")]),
      visit("council", "flight", "A sudden rise", council, [item("Who takes the risk?", "council")]),
      visit("gate", "flight", "Sin turns the key", cite("II.871–889 · VIII.229–246", open.note + " Raphael remembers an earlier patrol during creation. He found these same gates barred and heard the outcry within.")),
      visit("void", "flight", "No foothold", drop),
      visit("throne", "flight", "Directions from Chaos", directions, [event("A look ahead", "forecast")]),
      visit("wall", "flight", "The first landing", landing, [item("A traveller on foot", "landing")]),
      visit("stair", "flight", "A view from the lower step", cite("III.501–544, 556–566", "The stair is sometimes drawn up. Satan finds it down and looks into the world from the lower step before plunging among the stars.")),
      visit("sun", "flight", "Uriel points", cite("III.541–575, 637–742", "Once inside, Satan makes for the sun. Disguised as a young angel, he asks Uriel where to find humankind.")),
      visit("peak", "flight", "A mountain landing", cite("III.724–743", "Uriel points out Earth and Paradise. Satan wheels down onto the summit of Niphates.")),
      visit("garden", "flight", "Over the boundary", cite("IV.172–183", "The garden has one gate facing east. Satan leaps the wall instead.")),
      visit("life", "flight", "A perch above the garden", cite("IV.194–205, 218–222", "Satan flies to the highest tree and sits like a cormorant, using the tree of life as a lookout. The forbidden tree grows beside it.")),
    ], "#82471d"),
    route("Sin and Death", "X.282–350", "The builders gather material from the abyss. Their road runs from Hell to the outside of the world, well short of Eden.", [
      visit("gate", "build", "The work begins", cite("X.282–300", "Sin and Death fly apart, drive matter in from both sides and bind it at the mouth of Hell.")),
      visit("wall", "build", "Chains at the landing", bridge, [item("One bridge", "bridge"), event("The forecast fulfilled", "built")]),
    ], "#993a2c"),
    route("Satan’s return", "X.384–420", "Satan sends the builders on to Earth. He takes their new road in the opposite direction.", [
      visit("wall", "return", "Father and children", cite("X.347–353, 384–405", "Satan admires the bridge. He greets Death as both his son and his grandson.")),
      visit("gate", "return", "The empty guard post", back, [event("Down the causeway", "return")]),
    ], "#236467"),
    route("Gold for Pandemonium", "I.670–798 · II.1–7", "Follow the material through three different crews. Mammon leads the miners. The poem gives the smelting and the casting to others.", [
      visit("mine", "gold", "The hill opened", cite("I.670–690", "A burning summit betrays metal within. Mammon’s brigade opens a wound in the hill and digs out gold.")),
      visit("cells", "gold", "Fire from the lake", cite("I.700–704", "A second company melts and separates the ore. Channels from the lake supply heat beneath the cells.")),
      visit("mould", "gold", "The hollow places", cite("I.705–709", "A third crew makes a mould in the ground. The narrator compares the distribution of molten metal to breath entering organ pipes.")),
      visit("council", "gold", "The hall rises", cite("I.710–731, 752–758, 789–798 · II.1–7", "The temple rises to music. Bronze doors swing open below a sculpted frieze. Heralds summon the leaders, who sit on golden seats under hanging lights. The crowd shrinks, but the leaders keep their size."), [event("The summons", "summons")]),
    ], "#925420"),
    route("Abdiel’s refusal", "V.755–907 · VI.1–199", "Abdiel leaves the rebels to stand before the throne. By morning he is marching back toward the army he left behind.", [
      visit("north", "abdiel", "One dissenter", cite("V.755–767, 896–907", "Satan gathers his followers at the towers in the north. Abdiel turns his back on those towers and walks away alone."), [event("Abdiel alone", "refusal")]),
      visit("mount", "abdiel", "A report already known", cite("VI.1–41", "After a night crossing Heaven, Abdiel finds the army ready for a war he thought he alone could report. The host brings him before the throne.")),
      visit("field", "abdiel", "Opponents meet again", cite("VI.66–96, 107–125, 181–199", "The armies approach one another. The angel who disputed with Satan now strikes his crest and drives him back.")),
    ], "#436078"),
    route("The host expelled", "VI.833–879 · I.44–58", "Raphael supplies the descent that precedes the poem’s opening. The breach closes behind the rebels. Their fall takes nine days before the pause on the lake.", [
      visit("field", "rout", "Weapons dropped", cite("VI.833–855", "The Son’s thunder breaks the enemy’s resistance. He checks his force because his purpose is expulsion.")),
      visit("breach", "rout", "An opening in the wall", cite("VI.856–866, 878–879", "The crystal wall rolls inward and exposes the deep. The rebels throw themselves down. Heaven repairs the breach.")),
      visit("deep", "rout", "The first nine", cite("VI.871–877", "Raphael counts the nine days during which the host falls through Chaos. Hell receives the whole rout."), [event("The descent", "fall")]),
      visit("lake", "rout", "The second nine", cite("I.44–58", "The narrator measures the stunned interval in equivalents of human day and night. The host has already landed."), [event("The opening pause", "lake")]),
    ], "#934e34"),
    route("The work of creation", "VII.192–243, 544–594", "Raphael looks back from the garden to the boundary set in Chaos. The point on the rim stands for the full circle traced by the compasses.", [
      visit("portal", "create", "The open gates", cite("VII.192–215", "The procession gathers around the Son. Golden hinges turn to let them out and the company looks from Heaven’s shore into the abyss.")),
      visit("waters", "create", "A command to the waves", cite("VII.210–223", "Winds throw up waves as high as mountains. The Word orders peace and rides into Chaos, with the company following.")),
      visit("rim", "create", "A circumference", cite("VII.224–243", "With one foot of the compasses fixed, the Son turns the other through the deep. Here Raphael tells Adam how the bounds of their world were set."), [event("The compasses", "compass")]),
      visit("portal", "ascent", "Return after six days", cite("VII.548–576", "When creation is complete the procession goes up again. The singers call on Heaven’s gates to open for the returning Creator.")),
      visit("mount", "ascent", "The seventh evening", cite("VII.574–594", "The road to the throne has gold for dust and stars for pavement. The Son sits beside the Father as evening falls in Eden."), [event("The seventh evening", "creation")]),
    ], "#295761"),
    route("The night search", "IV.776–871", "Gabriel divides his watch into two patrols. Ithuriel and Zephon leave the formation to search the bower and rejoin the guards with a captive.", [
      visit("east", "watch", "The watch goes out", cite("IV.539–554, 776–796", "Gabriel, stationed at the one entrance, sends the two halves of the watch around opposite sides of the garden. Two angels get a special charge.")),
      visit("bower", "watch", "A touch of the spear", cite("IV.788–820", "Ithuriel and Zephon go straight to the bower. A touch of Ithuriel’s spear forces the figure at Eve’s ear to resume its own shape."), [event("The searchers’ discovery", "sleep")]),
      visit("west", "watch", "The patrols reunite", cite("IV.858–871", "The patrols have just met in the west when Gabriel sees two familiar figures approaching with a third.")),
    ], "#4c6650"),
    route("Raphael as guest", "V.219–391 · VIII.636–653", "The messenger sees a tiny Earth from the open gate of Heaven. The larger view of Eden follows him past the guards to Adam’s midday meal.", [
      visit("mount", "guest", "A friendly warning", cite("V.219–246", "The Father calls Raphael and sends him to converse with Adam while the couple rest from work."), [event("The mission", "mission")]),
      visit("portal", "guest", "Golden hinges", cite("V.247–261", "The choirs part for the messenger. Heaven’s gate opens of itself and he sees Earth, small among the globes.")),
      visit("garden", "guest", "The descent", cite("V.260–276", "Raphael flies between worlds toward the garden crowned with cedars. The view changes scale at the cliff.")),
      visit("east", "guest", "The guards rise", cite("V.275–293", "Raphael lands on the eastern cliff. The angels on watch recognize him in his six-winged form and rise as he passes their tents.")),
      visit("bower", "guest", "At table", cite("V.298–307, 356–391 · VIII.636–653", "Adam comes out to meet his guest and leads him back into the shade. Their conversation runs through Book VIII before the angel leaves."), [event("A question about the war", "question")]),
    ], "#315775"),
    route("The concealed return", "IX.53–787", "Satan comes back beneath the garden. He rises in mist, enters the serpent, finds Eve among the roses and leads her to the forbidden tree.", [
      visit("stream", "mist", "Under the hill", cite("IV.223–235 · IX.53–74", "The Tigris vanishes under the garden. Satan evades the guarded entrance by sinking with the water."), [event("The river passage", "river")]),
      visit("spring", "mist", "Where water rises", cite("IX.71–75, 179–191", "Satan rises in the fountain by the tree of life. Later he enters a sleeping serpent. The poem leaves the animal’s exact hiding place open.")),
      visit("roses", "mist", "Eve alone", cite("IX.412–438", "After searching field, bower and water, the intruder sees Eve supporting drooping flowers with a band of myrtle.")),
      visit("tree", "mist", "The guide’s destination", cite("IX.575–578, 625–653, 780–787", "The serpent describes red and gold fruit and offers a short way past myrtles and a fountain. Eve follows, recognizes the forbidden tree and eventually takes the fruit."), [item("The first wound", "eat")]),
    ], "#873c30"),
    route("Adam leaves the garden", "XI.357–380 · XII.575–649", "Michael’s visions unfold while Adam stays on the hill. The final descent brings him back to Eve before the angel leads them down the cliff.", [
      visit("bower", "exile", "Eve sleeps below", cite("XI.357–369 · XII.606–608", "Michael leaves Eve asleep and asks Adam to follow him. The return identifies the sleeping place as the bower.")),
      visit("hill", "exile", "The highest point", cite("XI.370–380 · XII.1–12, 575–588", "Michael shows Adam his descendants, then continues in words as Adam’s sight tires. No earthly journey takes the listener to the Flood."), [event("Vision becomes speech", "speech")]),
      visit("bower", "exile-home", "Back to Eve", cite("XII.606–623", "Adam runs ahead when the two descend. Eve is already awake and ready to go.")),
      visit("east", "exile", "One hand each", cite("XII.624–639", "As the fiery sword approaches, Michael takes a hand of each parent and leads them directly to the gate.")),
      visit("plain", "exile", "The guide disappears", cite("XII.639–649", "Below the cliff the couple look back at the armed entrance. They leave the garden together and continue through Eden."), [event("The final steps", "exit")]),
    ], "#516838"),
    route("Across Lethe and back", "II.570–621", "While Satan heads for the gates, other bands explore Hell. The narrator pauses their search to describe a punishment that awaits them all.", [
      visit("fires", "furies", "A punishment in turns", cite("II.570–581, 596–601", "Bands looking for a better home set out along four rivers. The Furies will drag the damned from beds of fire to the ice at regular intervals.")),
      visit("ford", "furies", "A single drop", cite("II.582–586, 604–609", "Far from the four rivers feeding the lake, Lethe winds slowly. Ferried across, the damned reach for a drop that would erase the memory of misery and of happiness alike.")),
      visit("ice", "furies", "Cold that burns", cite("II.587–603", "Beyond the water, hail piles up like a ruined building. The prisoners freeze fast in the ice and suffer the effects of burning even here.")),
      visit("ford", "guard", "The guarded ford", cite("II.604–614", "They must cross Lethe on the way back too. Medusa guards the ford and the water itself retreats from their lips.")),
      visit("fires", "guard", "No place of rest", cite("II.599–603, 614–621", "The return to the heat makes the contrast sharper. When the narrator resumes the story of the exploring bands, they have seen their fate and found no refuge.")),
    ], "#6c3b67"),
  ];
  return { ...common, id, name: "Across Chaos", anchors,
    note: "Start at the lake and follow Satan to the world on its golden chain. The broken trail records a struggle. Select Sin and Death for the bridge in Book X, then follow Satan back. Height separates realms. The frames above Pandemonium and at lower right enlarge Hell and Eden. Their positions on the page have no bearing on their height. The gate, the pavilion and the stars are drawn freely from II.645–649, 959–967 and III.563–573. Milton leaves the shape of Heaven open in II.1048.",
    geography: { chart: "elevation", allEstimated: true, cartouche: [457, 194], sources: witnesses, horizon: 732,
      scale: { label: "Realms above and below" } },
    scene: group(chaos, world, heaven, hell, effort, key, eden, rivers), places: { settlements, titles,
      details: {
        "Hate": { at: [521, 599], minZoom: 1.8, offset: [4, 12] },
        "Sorrow": { at: [617, 609], minZoom: 1.8, offset: [2, -9] },
        "Lament": { at: [525, 662], minZoom: 1.8, offset: [-4, -7] },
        "Fire": { at: [611, 654], minZoom: 1.8, offset: [-7, 14] },
        "The golden chain": { at: [1050, 158], minZoom: 1.6, offset: [23, 3] },
        "The trees of Eden": { at: [1190, 407], minZoom: 2, offset: [0, -20] } } },
    passages: paths, books: book("The inset draws the four tributaries of the burning lake beside one another. Their courses are conjectural. Beyond the dividing line, the route across distant Lethe recurs at intervals and belongs to the damned as a whole. The first journey ends in Eden. The second reaches only the outer wall. Heaven and the garden combine scenes at different times. The crystal wall opens briefly in VI.860–879. The golden stair can be drawn up in III.517–526. The eastern cliff, west watch and two nearby trees follow Book IV. The bird recalls a comparison in IV.196. The serpent supplies the colours of the forbidden fruit in IX.575–578. Other distances and paths inside the garden are conjectural. Raphael leaves the motions of the heavens open in VIII.159–170.", routes) };
}

// The two bridge marks share a height. Michael’s flood lies above the
// departure, even though we read about it while Adam is on the hill.
function chronology() {
  const events = [];
  const witnesses = passages(
    "I.44–65, 752–798 · Nine equivalents of day and night, then the summons",
    "II.426–472, 864–889, 959–1055 · The choice of traveller and the forecast inside the flight",
    "III.57–80, 212–250, 419–431, 688–743 · A view from Heaven, an offer and the descent from the sun",
    "IV.172–190, 340–350, 555–575, 788–820, 995–1015 · Uriel’s warning and the night watch",
    "V.26–95, 219–246, 550–578, 601–615, 657–670, 889–907 · Eve’s dream and Raphael’s account of revolt",
    "VI.570–606, 650–667, 710–722, 871–879 · The weapons, the Son’s commission and the descent",
    "VII.216–243, 581–594 · The compasses and seventh evening",
    "VIII.250–266, 458–499 · Adam’s memories of his own and Eve’s beginnings",
    "IX.53–75, 179–191, 373–388, 780–792, 990–1007 · The return, separation and two acts of eating",
    "X.96–113, 175–218, 230–273, 301–367, 410–420, 504–521, 709–717, 1090–1104 · Sentences, bridge and aftermath",
    "XI.14–36, 368–384, 422–467, 735–745, 842–867 · The intercession and Michael’s visions",
    "XII.1–12, 142–158, 320–334, 411–424, 456–465, 575–590, 625–649 · Spoken prophecy and departure");
  const tracks = [
    { id: "poem", label: "Satan and his host", tint: "#934328", kind: "thread" },
    { id: "heaven", label: "Heaven and its messengers", tint: "#3f608b", kind: "realm" },
    { id: "garden", label: "Adam, Eve and Eden", tint: "#35614c", kind: "personal" },
    { id: "future", label: "Michael’s prophecy", tint: "#755183", kind: "thread" },
  ];
  const strand = {
    heaven: "offer warning watch mission decree refusal guns command fall compass creation sentence incense",
    garden: "play dream question waking rib parting eat join war prayer hill speech within exit",
    future: "brothers flood abraham throne rising renewed",
  };
  const track = new Map(Object.entries(strand).flatMap(([id, keys]) => keys.split(" ").map(key => [key, id])));
  const scene = (key, t, name, evidence, narrativeRole = "main", major = false) => {
    const order = events.length + 1;
    events.push({ id: key, t, order, readingOrder: order, name, track: track.get(key) || "poem", segment: "action",
      orderSegment: "verse", narrativeRole, major, kind: major ? "revelation" : "milestone",
      date: major ? "Book " + evidence.locator.split(".")[0] : undefined, books: [title], ...evidence });
  };
  scene("lake", 4, "Nine at rest", cite("I.44–58", "The narrator compares the stunned pause on the lake to nine human days and nights. The descent is already over."), "main", true);
  scene("summons", 5, "Summons", cite("I.752–798", "Heralds call the leaders to Pandemonium. The throng pours into the building before the select assembly sits down."));
  scene("council", 5, "Satan rises", council);
  scene("open", 6, "The key", open);
  scene("directions", 7, "Chaos points", directions);
  scene("forecast", 20, "Bridge foretold", forecast, "vision", true);
  scene("glimpse", 8, "A hanging world", cite("II.1034–1055", "The narrator brings us back to the struggle. In the growing light Satan catches sight of the world."));
  scene("offer", 8, "Life for life", cite("III.57–80, 212–250", "The Father sees Satan about to land. When he asks who will die for humankind, the heavenly company falls silent until the Son offers himself."));
  scene("landing", 9, "The outer wall", cite("III.419–431", landing.note));
  scene("sun", 10, "Uriel points", cite("III.723–743", "From the sun Uriel points out Earth, Paradise and Adam’s bower. His visitor flies down to Niphates."));
  scene("garden", 11, "Over the wall", cite("IV.172–183", "Satan leaps into Eden. The gate at the east is still the garden’s only entrance."));
  scene("play", 11, "Lion and kid", cite("IV.340–346", "In Eden a lion holds a young goat in its paw at play. The scene gives us no reason to fear for this particular kid."));
  scene("warning", 11, "The warning", cite("IV.555–575", "At evening Uriel tells Gabriel how the visitor he guided at noon betrayed himself by a change of expression on the mountain."));
  scene("sleep", 12, "At Eve’s ear", cite("IV.788–820", "Ithuriel and Zephon find Satan crouching like a toad beside Eve in the bower. She sleeps through the discovery."));
  scene("watch", 12, "The scales", cite("IV.1008–1015", "Gabriel bids Satan look up. The rising scale makes the outcome plain and Satan flees with the night."));
  scene("dream", 13, "Eve’s dream", cite("V.26–95", "Awake, Eve tells Adam of a guide, fruit and a flight. She can report her dream. She never saw the searchers."));
  scene("mission", 13, "Raphael sent", cite("V.219–246", "The Father sends Raphael to talk with Adam during the midday rest. The warning is to leave Adam free to choose."));
  scene("question", 14, "Adam asks", cite("V.550–569", "Adam wants the whole story of the war. Raphael hesitates over how to describe events beyond human sight."));
  scene("decree", 1, "The decree", cite("V.601–615, 657–670", "Raphael repeats the Father’s command to honour the Son. Satan takes the tribute as a loss of his own rank."), "flashback");
  scene("refusal", 1, "Abdiel alone", cite("V.896–907", "In Raphael’s account Abdiel leaves the rebels. The guest has taken Adam back to a time before the poem’s opening."), "flashback");
  scene("guns", 2, "Cannon", cite("VI.570–606, 650–667", "A battery overturns the angels in their armour. Mountains bury the guns and then both armies throw hills."), "flashback");
  scene("command", 2, "The Son sent", cite("VI.710–722", "The Father commands the Son to drive the rebels out of Heaven. Raphael tells Adam how the war ended."), "flashback");
  scene("fall", 3, "Nine falling", cite("VI.871–879", "Raphael counts nine days from Heaven to Hell. After the descent comes the pause that opens Book I."), "flashback", true);
  scene("compass", 4, "Compasses", cite("VII.216–243", "The Word stills the tumult of Chaos. One foot of the compasses turns around the other to set the world’s bounds."), "flashback");
  scene("creation", 4, "Seventh evening", cite("VII.581–594", "Raphael pairs evening in Eden with the Son’s return to the throne. The evening belongs to creation, long before the conversation."), "flashback");
  scene("waking", 4, "First light", cite("VIII.250–266", "Adam in turn remembers opening his eyes under the sky. He describes new sensations to an angel who has just described creation."), "flashback");
  scene("rib", 4, "The rib", cite("VIII.458–499", "Adam says that even as his eyes closed, his inward sight let him watch the making of a woman from his side."), "flashback");
  scene("river", 15, "By the Tigris", cite("IX.53–75", "After seven nights moving with darkness, Satan returns on the eighth. He sinks into the Tigris and rises in the fountain by the tree of life."));
  scene("snake", 15, "Serpent", cite("IX.179–191", "Satan enters through the sleeping serpent’s mouth. He settles inside without waking the animal and waits for dawn."));
  scene("parting", 16, "Hands part", divide);
  scene("eat", 17, "Eve eats", eat);
  scene("join", 18, "Adam eats", join);
  scene("sentence", 19, "To dust", cite("X.96–113, 175–209", "At the close of day the Son calls the pair out from the trees. The sentence on the serpent mentions the woman’s seed. Adam learns he must return to dust."));
  scene("scent", 19, "A new scent", cite("X.230–273", "Sin feels new powers after Satan’s success. She proposes a path to ease his return. Death smells mortal change and offers his help."));
  scene("built", 20, "Bridge built", bridge, "main", true);
  scene("return", 21, "Satan returns", back);
  scene("hiss", 21, "The hiss", cite("X.504–521", "Satan expects acclaim at the end of his report. The delegates hiss instead. He finds himself becoming a serpent in their midst."));
  scene("war", 21, "Beasts at war", cite("X.709–715", "Beasts turn on beasts, birds on birds and fish on fish. The narrator speaks of whole kinds. The kid of Book IV vanishes from the account."));
  scene("prayer", 22, "Both kneel", cite("X.1097–1104", "The pair return to the place of judgment. Together they confess their faults and ask pardon."));
  scene("incense", 22, "Incense", cite("XI.14–36", "Their prayers pass through Heaven’s doors. The Son mixes them with incense and offers to interpret the sighs to the Father."));
  scene("hill", 23, "On the hill", cite("XI.370–380", "Michael and Adam climb to the highest point of Paradise. Here Adam can look over the world."));
  scene("brothers", 26, "The first death", cite("XI.429–467", "Adam sees the reaper strike the shepherd. Michael tells him both are his sons and that he has seen the first human death."), "vision");
  scene("flood", 27, "Flood in vision", cite("XI.735–745, 842–867", "Adam watches the flood subside. The ark seems to come to rest. His children’s future reaches him before he has left the garden."), "vision", true);
  scene("speech", 24, "Eyes tire", cite("XII.1–12", "The angel can see Adam’s sight failing. He changes from showing to telling. Both are still on the hill."));
  scene("abraham", 28, "Abraham", cite("XII.145–155", "Michael describes the future of Abraham’s family in words. Adam hears this part of the lesson."), "vision");
  scene("throne", 29, "David", cite("XII.320–330", "Michael connects the promise made to the second king with the seed foretold to Eve and to Abraham."), "vision");
  scene("rising", 30, "Before dawn", cite("XII.411–424", "Michael carries the prophecy through the crucifixion to the Son’s rising before the third dawn."), "vision");
  scene("renewed", 31, "Earth restored", cite("XII.459–465", "Michael describes a judgment and a time when the whole Earth will be Paradise. The garden is still about to close behind the pair."), "vision");
  scene("within", 24, "Within", cite("XII.575–588", "Back in the conversation on the hill, Michael tells Adam how faith, patience and charity can give him a paradise within."));
  scene("exit", 25, "Hand in hand", cite("XII.625–649", "The angel leads the pair out. They look back at the gate and walk together. Their place of rest is still to be chosen."), "main", true);
  const tick = (t, label, segment = "action") => ({ t, label, segment, major: true });
  const volume = e => e.locator.split(".")[0];
  const ticks = [...new Set(events.map(volume))].map(label => {
    const group = events.filter(e => volume(e) === label);
    return tick((group[0].order + group.at(-1).order) / 2, label, "verse");
  });

  const link = (from, to, kind, label, locator, note) =>
    ({ from, to, kind, label, books: [title], ...cite(locator, note) });
  const links = [{ from: "forecast", to: "built", kind: "foreshadow", label: "One bridge", books: [title],
    ...cite("II.1023–1033 · X.301–350", "One crossing has two positions in the poem. The first passage discloses what the builders will do after the Fall.") },
    link("sun", "warning", "causal", "Second thoughts", "III.723–743 · IV.555–575", "The guide follows his visitor with his eyes and alerts Gabriel when the stranger’s expression changes."),
    link("warning", "sleep", "causal", "Search the bower", "IV.561–575, 788–803", "Gabriel repeats the warning from the sun when he sends Ithuriel and Zephon to search the garden."),
    link("question", "decree", "retrograde", "Raphael looks back", "V.550–573, 601–615", "Adam’s request takes the conversation back before the war, to the decree that provoked Satan’s envy."),
    link("join", "scent", "causal", "A change felt in Hell", "IX.996–1004 · X.230–273, 350–367", "The builders register Satan’s success at a distance. Sin later tells him how she knew to follow him."),
    link("prayer", "incense", "causal", "A prayer heard", "X.1097–1104 · XI.14–36", "The prayer uttered at the place of judgment crosses the book division and reaches the Father through the Son."),
    link("hill", "brothers", "time-jump", "The first vision", "XI.376–380, 422–459", "Adam stands beside Michael in Eden as he watches his as yet unborn children."),
  ];
  // The curve keeps a single scene marker. Revisiting it along another
  // reading can change the speaker, detail or analogy worth following.
  const reading = (key, name, time, note, steps) => {
    const visits = steps.map(([id, locator, label, note]) => ({
      id: key + "/" + id, place: events.find(e => e.id === id).name, label, ...cite(locator, note),
    }));
    return { name, time, note, refs: [0], major: true, stops: visits.map(v => v.place), visits };
  };
  const routes = [
    { name: "The telling", major: true, stops: events.map(e => e.name), refs: [0],
      note: "The narrator, Raphael, Adam and Michael carry the poem back and forth across the Fall." },
    reading("road", "One road, two directions", "I–IV, IX–X", "Keep the narrator’s forecast inside the flight. The travellers only get a road after the Fall.", [
      ["lake", "I.50–65", "A prisoner looks round", "Satan’s eyes take in a prison like a furnace. The flames make darkness visible and show him the suffering around him."],
      ["summons", "I.775–798", "Room in the hall", "At a signal the crowd shrinks to fit the building. The leaders who will debate a way out keep their full dimensions in a chamber well inside."],
      ["council", "II.431–456", "Three obstacles", "Satan names the bars, the danger of ceasing to exist in the void, and whatever waits beyond it. He makes his right to rule depend on facing danger first."],
      ["open", "II.864–887", "A daughter chooses", "Sin calls her father the source of her being and chooses to obey him. The doors swing wide enough for a whole army. Only her father needs to pass through now."],
      ["directions", "II.990–1009", "Chaos remembers", "Chaos remembers the noise of the rout. The chain to look for hangs from the very side of Heaven that Satan and his army fell from."],
      ["forecast", "II.1015–1033", "Two perilous voyages", "The Argo among the rocks and Ulysses steering past a whirlpool help measure Satan’s danger. A few verses later the reader learns how easily other spirits will cross."],
      ["glimpse", "II.1034–1053", "A damaged ship", "As the noise abates, Satan resembles a ship reaching port with its rigging torn. From this distance he can make out the chain and the towers but cannot tell the shape of Heaven."],
      ["landing", "III.419–431", "On foot outside", "The lights are inside the shell. Satan walks on the stormy, starless side of the world, exposed to the Chaos he has just crossed."],
      ["sun", "III.723–743", "A spot in the light", "Reflected light marks Earth for the visitor. Uriel narrows his directions to a spot and a patch of shade. Satan bows and descends in sweeping turns."],
      ["garden", "IV.172–190", "One bound", "At ground level the undergrowth closes every path. The leap over the wall invites us to see the intruder as a wolf jumping into a sheepfold."],
      ["river", "IX.67–76", "A place since lost", "The narrator interrupts the return to say this inlet has disappeared. He attributes the change to sin. The river preserves a way in for just this moment in the story."],
      ["snake", "IX.179–191", "One last threshold", "The mist creeps through thickets and finds a head in the middle of a coil. The entrance Satan uses here is the mouth of a living creature."],
      ["scent", "X.235–252", "What delay tells Sin", "Why has her father stayed away so long? Sin reasons that failure would have brought him straight back under pursuit. She now feels her own wings growing."],
      ["built", "X.306–320", "An imperial crossing", "The narrator measures this work against Xerxes joining Europe and Asia. The comparison ends as the builders fasten their hanging rock to the site of the first landing."],
      ["return", "X.410–420", "Chaos resists", "The planets suffer as the builders pass. Behind them, on either side of Satan’s road, Chaos beats against the bars in vain."],
      ["hiss", "X.504–521", "The traveller falls again", "First Satan hears the assembly hiss. Then his own legs twist together and he falls on his belly. His forked tongue can only answer in kind."],
    ]),
    reading("watch", "The watch over Eden", "III–V, IX", "Uriel’s directions become grounds for alarm. An armed search and a friendly warning both precede Satan’s second entry.", [
      ["sun", "III.688–703", "A plausible request", "The sharpest eyes in Heaven find the stranger’s curiosity praiseworthy. Why settle for a report of God’s works if you can see them for yourself?"],
      ["warning", "IV.555–575", "Out of sight", "Uriel travels on a sunbeam to speak to Gabriel. He can describe where the visitor landed and what his face betrayed, but the shade has hidden his later movements."],
      ["sleep", "IV.798–814", "The lightest touch", "A spear does what the sun’s regent could not do by looking. Ithuriel barely touches the toad and the intruder springs up in his own shape."],
      ["watch", "IV.995–1015", "A battle averted", "The weights measure the outcomes of leaving and of fighting. The second flies up to the beam. Gabriel can point to the result before either side strikes a blow."],
      ["dream", "V.39–57", "A familiar voice", "In the dream Eve goes looking for Adam, whose summons she thinks she heard. She comes upon a winged figure whom she takes for a visitor from Heaven."],
      ["mission", "V.229–245", "What arms cannot stop", "The Father expects force to be resisted. Deceit is the danger that calls for a friend sitting with Adam in the shade and spelling out the enemy’s intentions."],
      ["question", "V.550–562", "Time for an explanation", "Adam still trusts his own constancy. The news that rebellion was possible in Heaven has shaken him enough to ask for the details. He checks the sun and finds ample time."],
      ["river", "IX.53–68", "Seven nights out of sight", "Remembering Uriel, Satan keeps pace with the darkness. Three circuits follow the equator and four go from pole to pole. He approaches from the side away from the guard."],
      ["snake", "IX.181–191", "An unwary host", "The sleeping serpent lies in the grass, feared by none and afraid of nothing. The new intelligence inside it can wait undetected until morning."],
    ]),
    reading("memory", "Raphael and Adam remember", "V–VIII", "An invitation to tell the war reaches back before the opening. Raphael describes creation from above and Adam remembers waking on Earth.", [
      ["question", "V.563–578", "How to describe spirits", "Raphael asks how human senses can grasp invisible deeds. He proposes comparisons with earthly bodies, then wonders how much Earth itself resembles Heaven."],
      ["decree", "V.601–615", "The cost of refusal", "In the speech Raphael recalls, every order of angel must bow. The Father spells out what disobedience will mean, down to the darkness in which the poem began."],
      ["refusal", "V.889–907", "Who made the angels?", "Abdiel says Satan will learn who created him when he feels the power that could undo him. He turns his back on the towers and walks through the jeering crowd."],
      ["guns", "VI.571–594", "Raphael under fire", "Raphael remembers seeing what looked like pillars or felled tree trunks on wheels. It takes the touch of a burning reed to show the watching angels what the openings are for."],
      ["command", "VI.710–722", "Another set of wheels", "Against the wheeled guns the Father sends a chariot that shakes Heaven to its foundation. The Son can carry the Father’s own weapons into battle."],
      ["fall", "VI.871–881", "Two closures", "At one end of the descent Hell takes in the whole army and closes over it. At the other, the section of wall that rolled away from Heaven rolls back into place."],
      ["compass", "VII.216–231", "The wheels stop", "The Word rides deep into Chaos with his escort. The first circular movement after the wheels come to rest traces the circumference of the entire created world."],
      ["creation", "VII.581–594", "Two places at once", "The Son sits down beside the Father. Raphael pauses to explain how the Father can have accompanied him through creation and remained on the throne."],
      ["waking", "VIII.250–266", "Where memory begins", "Adam wonders who could remember his own beginning. His first impressions are of lying in the flowers and feeling sunlight dry his skin. Only then does he stand and look round."],
      ["rib", "VIII.458–485", "Between two wakings", "In the vision Adam watches the wound close and the woman take shape. When she vanishes he wakes to look for her and recognizes the figure he has seen in sleep."],
    ]),
    reading("answer", "The wound and the answer", "III–V, IX–XI", "The Son volunteers before the pair have eaten. He judges them and then presents their prayers. The animal world also changes.", [
      ["offer", "III.228–249", "Who can ask for grace?", "The Son anticipates a debt humans cannot pay and help they cannot even ask for. He offers to die for them, confident the Father will bring him out of the grave."],
      ["play", "IV.340–350", "A warning in the play", "The elephant twists its trunk to make the pair laugh. Close by, the serpent knots its tail. The narrator can already see a warning in that second performance."],
      ["dream", "V.74–94", "The taste of a promise", "The dream visitor promises access to Heaven. The smell of the fruit seems irresistible to Eve and a taste appears to carry her above the clouds. She wakes relieved."],
      ["parting", "IX.373–386", "A calculation of pride", "Eve doubts that so proud an enemy would pick the person he thinks weaker. She reasons that if he does try, her victory will put him to even greater shame."],
      ["eat", "IX.780–792", "Expectation and taste", "As Nature sighs, Eve notices only the taste. The narrator leaves open how much of her delight she owes to the knowledge she expects to gain."],
      ["join", "IX.990–1007", "Two kinds of tears", "Eve weeps for joy over Adam’s willingness to share her fate. When he eats, the drops come from the sky. Eve joins him in eating again."],
      ["sentence", "X.201–218", "The first service", "Adam will have to sweat for bread. Even as the Son postpones his death, he clothes the couple against a change of weather. The narrator recalls the washing of feet."],
      ["war", "X.709–717", "A change of diet", "Creatures that used to graze begin eating one another. Some flee at the sight of a human, others glare. Adam can see only part of the damage from his hiding place."],
      ["prayer", "X.1090–1104", "Words put into practice", "Adam imagines their tears watering the ground and their sighs filling the air. Within a few lines the narrator repeats the image as the two do what Adam proposed."],
      ["incense", "XI.22–36", "A different harvest", "The Son calls those prayers the first fruits of grace. He judges their fragrance sweeter than anything Adam could have grown in Eden before he fell."],
    ]),
    reading("sight", "Sight gives way to speech", "XI–XII", "Keep the listener on the hill while his descendants come and go. The lesson ends with advice for living outside the gate.", [
      ["hill", "XI.368–384", "Two sleepers", "Eve stays asleep below as Adam wakes to foresight. Michael reminds him of the earlier occasion when he slept and she came to life."],
      ["brothers", "XI.429–455", "Before Adam knows them", "An altar divides the tilled field from the sheepfolds. Adam asks why the man who offered the better sacrifice has suffered. Only then does Michael tell him the men are brothers."],
      ["flood", "XI.850–862", "Signs of land", "The ark seems fixed on a peak. After the raven, a dove goes out twice. The olive leaf in its bill gives Adam a sign of peace even before dry ground appears."],
      ["speech", "XII.1–12", "A traveller’s halt", "The pause at the book division resembles a midday rest on a journey. It gives Adam a chance to speak before Michael asks him to listen to the rest."],
      ["abraham", "XII.142–158", "What Adam can still see", "The vision has ended, yet Michael can point out Carmel, the Jordan and the Nile. His voice supplies the future movements of a family across that landscape."],
      ["throne", "XII.320–334", "Two royal sons", "The promise looks to the last of kings. Michael returns to the next generation to tell how David’s immediate heir will move the ark from tents to a temple."],
      ["rising", "XII.411–424", "Who sees the rising?", "The stars of morning will see the Son come from the grave. Adam hears what the deliverer’s death and return will mean for his own release."],
      ["renewed", "XII.456–465", "A wider Paradise", "The Son resumes his place at the Father’s right hand before returning as judge. For those he receives into bliss, Michael allows either Heaven or a wholly transformed Earth."],
      ["within", "XII.575–590", "A limit to knowledge", "Knowing every star by name would add nothing essential to the lesson. Michael asks for deeds to match knowledge, then calls Adam down from the summit."],
      ["exit", "XII.625–649", "A last look back", "The heat of the approaching sword hastens their steps downhill. Only from the plain do they turn to see the armed gate behind them. Their next steps are slow."],
    ]),
  ];
  return { ...common, id: id + "-timeline", name: "The bridge foretold",
    note: "Read to the right through Milton’s twelve books. Read upward through the events they describe. The first high point gives away the bridge. The poem then returns us to Satan in mid-flight. Follow the second steep turn down to Raphael’s war in Heaven.",
    geography: { chart: "timeline", sources: witnesses, archetype: "warp", calendar: "Selected scenes in the twelve books", cartouche: [303, 51],
      chronology: {
        basis: "The narrator looks ahead from II.1023–1033 to X.301–350. Raphael looks back at the descent in VI.871–879. Michael shows the flood in XI.842–851 before Adam and Eve leave in XII.625–649.",
        uncertainty: "The steps give order alone. The pause at the lake, creation and Adam’s earliest memory share a broad interval. The poem leaves the relation between human and heavenly days open. Shared heights in Book X group the aftermath without fixing the hour of each scene.",
        travel: "Satan crosses Chaos without a road in Book II and returns by the causeway in X.414–420. Adam stays on the hill while Michael shows him the future.", refs: witnesses.map((_, i) => i) },
      warp: { mode: "narrative", readingScale: { unit: "passage", segments: [{ id: "verse", t0: 0, t1: events.length + 1 }] },
        storyScale: { unit: "scene", segments: [{ id: "action", t0: -1, t1: 33 }] }, storyLabel: "Order of events",
        storyTicks: [tick(1, "Rebellion"), tick(4, "Before council"), tick(7, "Chaos"), tick(11, "Eden"),
          tick(14, "Raphael"), tick(17, "Fruit"), tick(20, "Causeway"), tick(23, "Michael"),
          tick(25, "Exile"), tick(27, "Flood"), tick(29, "Kings"), tick(31, "Renewal")] },
      axis: { label: "Books in reading order", ticks }, tracks,
      events, links,
      annotations: [
        { at: [203, 165], width: 343, title: "Two passages, one bridge",
          text: "The narrator borrows a scene from Book X. Even before Satan can see his destination, we know how easily he will get back." },
        { at: [591, 165], width: 325, title: "After the fall",
          text: "The forecast in Book II waits for two choices. Earth responds once when Eve eats and again when Adam does." },
        { at: [987, 540], width: 307, title: "Two nines",
          text: "Raphael counts the time spent falling. In the opening lines the narrator measures the stupor that follows." },
        { at: [987, 699], width: 307, title: "Beyond the gate",
          text: "Adam sees the Flood. He hears about Abraham after his eyes tire. Both lie beyond the last line of his walk with Eve." },
      ] },
    books: book("The curve follows the order of passages in the twelve-book text. Its jumps mark changes of speaker or time. A shared height can also hold events whose precise relation remains open.",
      routes) };
}

// One gap twice. The two medallions concern the reader’s advance
// knowledge, while the arrows concern the travellers’ actual movements.
function readings() {
  const witnesses = passages(
    "II.410–472 · The silence, Satan’s decision and the narrator’s gloss",
    "II.817–889 · The promise of prey and Sin’s choice to turn the key",
    "II.888–889, 917–967, 988–1013 · Smoke, a fiery cloud, the bog and the court of Chaos",
    "II.1021–1055 · The road anticipated between the struggle and the glimmer of light",
    "III.419–431 · The bare outside of the world under Satan’s feet",
    "IX.780–787, 996–1004 · Earth responds twice to the taking of the fruit",
    "X.230–281 · Sin feels the attraction and Death smells prey",
    "X.282–325 · Polar winds, Xerxes, and chaining the causeway at the original landing",
    "X.326–370, 384–422 · Recognition and the division of the travellers",
    "X.466–479, 585–609 · The report in Hell and the arrival of the pair in Paradise");
  const spec = [];
  const add = mark => spec.push(mark);
  const refs = {
    council: [1], claim: [1], prey: [2], shell: [5], gate: [2], launch: [3], rise: [3], smoke: [3], drop: [3], lift: [3], struggle: [3],
    rebound: [3], throne: [3], forecast: [4], light: [4], landing: [4, 5], eat: [6], join: [6],
    drawn: [7], smell: [7], mole: [8], pins: [8], bridge: [8, 9], traffic: [4, 8], return: [9],
    division: [8, 9], report: [10], eden: [10], descent: [9, 10], through: [9, 10],
  };
  const evidence = (id, name, passage) => ({ id, name, books: [title], ...passage, refs: [0, ...refs[id]] });
  const words = (x, y, text, size, style = "label", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const stroke = (points, weight, tint = "ink", line) => add({ mark: "rule", points, weight, tint, line });
  const badge = (x, y, r, shape, tint, key, name, passage) =>
    add({ mark: "dot", at: [x, y], r, tint, shape, ...evidence(key, name, passage) });
  const card = (x, y, w, title, text, key, passage, tint = "ink") =>
    add({ mark: "card", box: [x - w / 2, y - 38, w, 76], tint, size: 22, title, text, ...evidence(key, title, passage) });
  const flight = (from, to, via, key, name, passage) =>
    add({ mark: "link", from, to, via, tint: "blue", weight: 4, line: "dashed", arrow: "end", ...evidence(key, name, passage) });
  card(212, 95, 313, "The council falls silent", "Who will go?", "council",
    cite("II.410–429", "Every face reflects the same alarm. No one offers to make the crossing."));
  card(1188, 95, 313, "Satan rises", "No time for a rival", "claim", council);
  add({ mark: "key", at: [69, 164], columns: 2, width: 169, size: 17, items: [
    { text: "First flight", tint: "blue", line: "dashed", arrow: true },
    { text: "Causeway", tint: "red", line: "double" },
  ] });
  add({ mark: "key", at: [1052, 164], columns: 2, width: 154, size: 17, items: [
    { text: "Foretold", tint: "red", shape: "ring" },
    { text: "Built", tint: "red", shape: "circle" },
  ] });
  words(700, 209, "Books II–III   ·   Satan alone", 20, "heading", "blue");
  words(700, 256, "The traveller still has to struggle", 31);
  for (const y of [345, 700]) {
    const early = y === 345;
    const a = early ? open : cite("X.282–300", "Like polar winds packing ice into a sea passage, the builders drive matter together. Death strikes the soil with his mace and stills the rest with his gaze. The two anchor this shore to Hell’s roots with slime.");
    badge(148, y, 23, "square", "gold", early ? "gate" : "mole", early ? "Sin opens the gates" : "The builders start", a);
    badge(1252, y, 23, "diamond", "teal", early ? "landing" : "pins", early ? "The first landing" : "Chains at the landing", early ? landing :
      cite("X.306–320", "Milton compares the work to Xerxes bridging the Hellespont to subdue Greece. The king joins Asia and Europe and lashes the angry waves. Back in Chaos, pins of adamant and chains secure the hanging rock to the world’s bare exterior."));
    words(148, y - 52, "Hell", 28);
    words(1252, y - 52, "Outer wall", 28);
    words(148, y + 61, early ? "Sin turns the key" : "Death hardens the soil", 20, "caption");
    words(1252, y + 61, early ? "Satan lands" : "The chains hold", 20, "caption");
  }
  card(148, 228, 202, "Satan offers prey", "II.817–849", "prey",
    cite("II.817–849", "Satan promises the two guards unlimited food in the world he hopes to find. Death smiles at the prospect and Sin turns to answer her father."), "gold");
  card(1252, 228, 202, "A bare shell", "III.419–431", "shell",
    cite("III.419–431", "Satan walks on the outside of the world. What felt like solid land is a shell keeping Chaos apart from the bright spheres inside."), "teal");
  badge(350, 267, 9, "circle", "blue", "smoke", "At the brink",
    cite("II.888–889, 917–932", "Satan pauses on the brink, looking into the dark and listening. Smoke pours from the open doors. Once he spreads his wings that smoke becomes his first support."));
  words(350, 235, "Smoke lifts him", 19, "caption", "blue");
  badge(491, 303, 9, "circle", "blue", "rebound", "A cloud flings him up",
    cite("II.933–942", "Milton measures the drop in fathoms and the rebound in miles. The cloud throws Satan up as many miles as he fell fathoms. A bog finally checks that rush."));
  words(563, 290, "A fiery cloud", 19, "caption", "blue");
  badge(430, 393, 10, "circle", "blue", "drop", "The drop", drop);
  badge(780, 343, 10, "circle", "blue", "throne", "The way ahead", directions);
  flight("gate", "smoke", [[287, 321]], "rise", "The rising smoke", cite("II.927–931", "Satan pushes off with his wings spread and rides the smoke upward."));
  flight("smoke", "drop", [[402, 277]], "launch", "The smoke gives way", drop);
  flight("drop", "rebound", undefined, "lift", "A sudden reversal", cite("II.933–938", "The narrator says Satan would still be falling if the cloud had missed him."));
  flight("rebound", "throne", [[551, 375], [596, 338], [631, 369]], "struggle", "Feet and wings",
    cite("II.939–962", "Satan cannot keep to a single way of moving. He steers by the noise of the court of Chaos."));
  flight("throne", "landing", [[856, 300], [944, 324], [1006, 284], [1090, 329]], "light", "Back to the light",
    cite("II.1034–1055", "After the glimpse of the future the narrator resumes the journey. The light grows, the turmoil lessens and Satan can see the hanging world."));
  words(426, 433, "A sudden fall", 20, "caption", "blue");
  words(790, 388, "Chaos gives directions", 20, "caption", "blue");
  words(1071, 382, "The first light", 20, "caption", "blue");

  // Between the crossings, isolate the narrator’s jump and the condition
  // that has to be met before its other end can be reached.
  stroke([[49, 469], [1351, 469]], 0.9);
  stroke([[49, 598], [1351, 598]], 0.9);
  badge(105, 531, 27, "ring", "red", "forecast", "The narrator looks ahead", forecast);
  words(295, 518, "II.1023–1033", 21, "heading", "red");
  words(295, 557, "Spirits will pass both ways", 25);
  card(621, 532, 142, "Eve eats", "IX.781", "eat", eat, "green");
  card(789, 532, 146, "Adam eats", "IX.997", "join", join, "green");
  words(1101, 518, "X.301–350", 21, "heading", "red");
  words(1101, 557, "Sin and Death build", 25);
  badge(1295, 531, 27, "circle", "red", "bridge", "The crossing completed", bridge);
  card(357, 646, 213, "Sin feels a pull", "X.243–263", "drawn",
    cite("X.230–263", "Sin proposes building a path for Satan and the rest of the host. She trusts a new attraction to show her the way."), "red");
  card(1043, 646, 213, "Death scents prey", "X.264–281", "smell",
    cite("X.264–281", "Death agrees to follow his mother and promises equal help in the work. The scent of mortal life reaches him from Earth."), "red");
  words(700, 651, "Book X   ·   The same track", 20, "heading", "red");
  add({ mark: "link", from: "mole", to: "pins", arrow: "both", tint: "red", weight: 6, line: "double",
    ...evidence("traffic", "A two-way road", cite("II.1029–1033 · X.301–320", "The narrator predicts that spirits will travel both ways to tempt or punish mortals, with an exception for people under special protection. The road ends at Satan’s old landing place.")) });
  // A single unmeasured span. The arch is a mark for the causeway, not
  // a claim about the number of piers or how the builders engineered it.
  const curve = (rx, ry) => arc(700, 887, rx, ry, 180, 360, 64).map(q => q.map(round));
  add({ mark: "shape", points: [...curve(441, 164), ...curve(408, 137).reverse(), [259, 887]], tint: "red", fill: "red", weight: 2.4,
    ...evidence("division", "Three ways", cite("X.320–326, 397–414", "At the junction Satan can see ways to Heaven, the world and Hell. He takes the causeway. His children must still travel through the stars to reach Earth.")) });
  stroke(curve(450, 173), 1.4, "red");
  words(700, 791, "Three ways meet at the wall", 19, "caption", "red");
  add({ mark: "link", from: [991, 826], to: [409, 826], arrow: "end", weight: 4, tint: "teal",
    ...evidence("return", "Satan takes the road", back) });
  words(700, 868, "Satan returns to Hell", 29, "label", "teal");
  words(700, 905, "X.410–420", 17, "heading");
  card(137, 862, 188, "Satan reports", "X.466–479", "report",
    cite("X.466–479", "Back among his peers, Satan contrasts the road they can now use with the danger he braved alone."), "teal");
  card(1263, 862, 188, "The pair arrive", "X.585–609", "eden",
    cite("X.585–609", "Sin reaches Paradise in bodily form. Death follows close behind. Sin assigns him plants and animals as his first food."), "teal");
  add({ mark: "link", from: "mole", to: "report", via: [[49, 700], [49, 792], [137, 792]],
    arrow: "end", weight: 3, tint: "teal", ...evidence("through", "Through the empty gates",
      cite("X.414–422, 466–479", "Chaos strikes back with waves, but the bars hold. Satan passes the abandoned post. He tells the assembly that a broad road now lies ready for their march.")) });
  add({ mark: "link", from: "pins", to: "eden", via: [[1351, 700], [1351, 792], [1263, 792]],
    arrow: "end", weight: 3, tint: "teal", ...evidence("descent", "Down through the stars",
      cite("X.397–414, 585–590", "Satan directs his children to Paradise. They fly among the constellations as he goes the other way.")) });
  return { ...common, id: id + "-bridge", name: "One road, twice told",
    note: "Read across the broken flight. Between the thrones of Chaos and the first glimmer of light, the narrator jumps forward. The open circle marks that glimpse. The solid one marks the work done in Book X. The teal arrows separate the travellers. Satan goes back to Hell. The builders continue to Eden.",
    geography: { chart: "diagram", sources: witnesses, archetype: "board", cartouche: [700, 102],
      subtitle: "Who can cross, and when?", spec },
    books: book("The gates and the outer wall stay fixed in both scenes. The broken line follows the changes of movement at II.927–950. Its height leaves the change of units from fathoms to miles unscaled. The arch stands for the whole causeway. Two comparisons frame its construction. Winds drive ice together until it blocks a passage in X.289–293. Xerxes makes a passage for conquest over the Hellespont in X.306–311. The narrator supplies the forecast. Sin credits her father with the design at X.354–370, though she and Death build it.") };
}

// Sin’s retrospective and Michael’s lesson have different horizons. The
// right-hand stem folds back at Isaac. A broken arrow skips generations.
function family() {
  const nodes = [], edges = [], unions = [];
  const keeper = "#245e62", rust = "#923426", green = "#436239", purple = "#65446b";
  const witnesses = passages(
    "II.646–659, 727–870 · Sin names the three generations and chooses whom to obey",
    "III.212–250, 280–319 · The Son offers his life and the Father names a second root",
    "IV.449–492, 723–735 · Eve’s first memory and the couple’s prayer for children",
    "V.601–615, 657–670 · The Son’s elevation and Satan’s envy",
    "VIII.458–499 · Adam’s account of the rib and the marriage",
    "X.175–192, 490–504, 979–991, 1029–1044 · The two seeds and the debate over posterity",
    "X.230–273, 301–420, 585–639 · The builders’ commission and its limit",
    "XI.422–468, 574–627, 665–711 · Brothers at the altar, the marriages and their children",
    "XI.719–737, 808–823, 861–900 · The household in the ark and the covenant",
    "XII.6–24, 101–172, 258–269 · The second stock, Abraham, Isaac and Israel",
    "XII.315–382, 391–435, 620–623 · David’s throne, the virgin and the promised Son");
  // The text counts only some generations. Leave the rest unnumbered.
  const generation = { satan: 0, sin: 1, death: 2, hounds: 3, adam: 0, eve: 0, reaper: 1, shepherd: 1, seventh: 6 };
  const person = (id, x, y, name, epithet, house, refs, locator, note, kind = "person") =>
    nodes.push({ id, name, epithet, at: [x, y], generation: generation[id], house, kind, w: 177, h: 73, size: 18,
      major: true, solid: house === "keepers" || id === "son", locator, note, refs: [0, ...refs] });
  const tie = (from, to, kind, note, via) => edges.push({ from, to, kind, note, via });
  person("satan", 134, 197, "Satan", "Father twice over", "traveller", [1, 4, 7],
    "II.737–746, 815–822 · V.657–670 · X.384–390",
    "The honour paid to the Son stirs Satan’s envy. He denies knowing either guard at first. After Sin speaks he calls her daughter. On his return he acknowledges both his ties to Death.");
  person("sin", 346, 367, "Sin", "Daughter of Satan", "keepers", [1, 7],
    "II.746–779, 850–889 · X.230–263",
    "Sin says she sprang armed from Satan’s head at the rebel assembly. Cast down with the host, she received the key and the charge to keep the gates shut. She claims her father has the stronger right to her obedience.");
  person("death", 134, 537, "Death", "Son and grandson", "keepers", [1, 7],
    "II.778–805 · X.264–300, 384",
    "Sin says she bore Satan’s child after the fall from Heaven. Her son turns on her. Later the two guards build together, and Death uses his mace to harden the earth they gather.");
  person("hounds", 346, 707, "Hell-hounds", "Born again each hour", "hounds", [1],
    "II.650–659, 790–805", "Sin says Death raped her and fathered the hounds. They keep returning to her womb, gnaw at her and break out again. Milton gives no fixed number.", "animal");
  tie("satan", "sin", "parent", "II.746–767 · Sin recalls her birth from Satan’s head. She says he saw his own likeness in her.", [[346, 197]]);
  unions.push({ partners: ["satan", "sin"], children: ["death"], at: [134, 367], busY: 452,
    kind: "incest", color: rust, weight: 4, label: "Father and daughter",
    note: "II.763–767, 778–787 · Sin says that she conceived Death by her father in Heaven and bore him in Hell." },
  { partners: ["sin", "death"], children: ["hounds"], at: [346, 537], busY: 622,
    kind: "incest", color: rust, weight: 4, label: "Death rapes Sin",
    note: "II.790–805 · Sin names the assault and identifies her own son as the father of the hounds." });

  person("adam", 580, 197, "Adam", "The first father", "garden", [5, 6],
    "VIII.458–499 · X.1029–1044", "Adam recalls seeing his own rib become his companion while he slept. After the Fall he argues that only by having children can they hope to see the serpent defeated.");
  person("eve", 794, 197, "Eve", "Mother of the race", "garden", [3, 6, 11],
    "IV.449–492 · X.979–991 · XII.620–623", "A voice leads Eve away from her reflection toward the man with whom she will have children. To spare them Death she later proposes childlessness. As she leaves Eden she counts the promised seed her consolation.");
  person("reaper", 580, 357, "The reaper", "His sheaf refused", "tents", [8],
    "XI.429–447, 454–459", "The reaper presents grain as it comes to hand. When heavenly fire passes over his gift, envy drives him to strike his brother with a stone. Michael identifies their kinship only after Adam has seen the blow.");
  person("shepherd", 794, 357, "The shepherd", "His offering accepted", "garden", [8],
    "XI.436–466", "He chooses the best firstlings from the flock. Adam struggles to reconcile the fire of acceptance with the sight of the shepherd dying. Michael tells him that faith retains its reward.");
  unions.push({ partners: ["adam", "eve"], children: ["reaper", "shepherd"], kind: "marriage", at: [687, 197], busY: 280,
    note: "IV.732–735 · VIII.485–499 · XI.454–455 · The pair pray for descendants. Michael calls the two men brothers born of Adam." });
  person("daughters", 580, 517, "Women in tents", "The reaper’s line", "tents", [8],
    "XI.581–592, 607–621", "Women come out from the tents dancing to the harp. Michael traces the tents and their daughters to the brother who killed. The intervening generations go unnamed.");
  person("hillmen", 794, 517, "Men of the hills", "Called sons of God", "garden", [8],
    "XI.574–592, 621–627", "These men come down from the hills devoted to worship and peace. Michael attributes their title to their religious lives. He gives no pedigree that would make them the slain shepherd’s children.");
  person("giants", 687, 677, "Giants", "Fame through war", "tents", [8],
    "XI.674–699", "Adam sees mass slaughter as the multiplication of the first brother’s crime. Michael identifies the warriors as children of the marriages Adam had thought so promising.");
  person("seventh", 687, 837, "The seventh", "Taken up alive", "garden", [8],
    "XI.665–671, 700–710", "The man who speaks for justice vanishes in a cloud. Michael counts him seventh from Adam and describes his exemption from death. His immediate parents remain unnamed.");
  tie("reaper", "daughters", "ancestor", "XI.607–615 · Michael identifies the tents with the killer’s descendants.");
  unions.push({ partners: ["daughters", "hillmen"], children: ["giants"], kind: "marriage", at: [687, 517], busY: 597,
    note: "XI.587–592, 683–688 · One sign gathers the multiple weddings whose children Michael identifies as giants." });
  tie("adam", "seventh", "ancestor", "XI.700–710 · The only explicit count here runs back to Adam.", [[465, 197], [465, 837]]);

  person("builder", 1038, 182, "Ark-builder", "One just man", "ark", [9, 10],
    "XI.719–737, 808–823, 861–878 · XII.6–17", "He preaches repentance, builds and boards last with his household. Adam sees a whole world grow again from one man. Michael calls this a second stock as he changes from vision to speech.");
  person("wife", 1252, 182, "His wife", "Among the last aboard", "ark", [9],
    "XI.735–737, 818–823", "Michael’s account of the boarding counts the four wives together. The builder’s wife enters as part of the household that the ark is to save. The poem gives her no individual speech in this scene.");
  person("wives", 1038, 278, "Their wives", "Three marriages", "ark", [9, 10],
    "XI.735–737, 861–867 · XII.6–17", "Along with the builder’s wife, these three women complete the eight human passengers. They descend from the vessel with the rest of the household that will people the earth again.");
  person("sons", 1252, 278, "Three sons", "The second stock", "ark", [9, 10],
    "XI.735–737 · XII.13–24, 101–104", "The father and his three sons enter with four wives. Michael later singles out one son for dishonouring his father. He leaves the sons unnamed.");
  tie("eve", "builder", "ancestor", "IV.473–475 · XI.870–878 · Adam recognizes the survivors as part of the family Eve was told she would bear.");
  unions.push({ partners: ["builder", "wife"], children: ["sons"], kind: "marriage", at: [1145, 182], busY: 230,
    note: "XI.735–737, 819–823 · The builder, his three sons and all four wives enter as one household. Milton gives no names here." },
  { partners: ["wives", "sons"], kind: "marriage", at: [1145, 278],
    note: "XI.735–737 · This sign gathers three couples aboard the ark. The poem gives no individual pairings." });
  person("abraham", 1252, 379, "Abraham", "Called out of Ur", "promise", [10],
    "XII.111–155", "Michael can see Abraham leave his father’s house. Adam has to listen. The gift of land to his descendants also carries the promise of a blessing to every nation.");
  person("isaac", 1038, 379, "Isaac", "Abraham’s son", "promise", [10],
    "XII.151–155, 267–269", "At first Michael speaks only of a son and a grandson. He supplies Isaac’s name when he explains why the people who win Canaan are called Israel.");
  person("israel", 1038, 480, "Israel", "Father of twelve sons", "promise", [10],
    "XII.153–164, 267–269", "The grandson goes down to Egypt during a famine. Michael makes the name Israel do double duty for the son of Isaac and for the people descended from him.");
  person("younger", 1252, 480, "A younger son", "Second in Egypt", "promise", [10],
    "XII.155–163", "One of the twelve has risen to second place in Pharaoh’s realm. He invites his father to live there. The family’s refuge becomes a place of slavery under a later king.");
  tie("sons", "abraham", "ancestor", "XII.6–17, 111–127 · Abraham belongs to the renewed human family. Michael gives no chain of intermediate fathers here.");
  tie("abraham", "isaac", "parent", "XII.151–155, 267–269 · Michael counts three generations including Abraham himself.");
  tie("isaac", "israel", "parent", "XII.267–269 · Israel is Isaac’s son.");
  tie("israel", "younger", "parent", "XII.155–163 · Of twelve sons Michael singles out the one who invites his father to Egypt.");
  person("david", 1038, 581, "David", "The second king", "royal", [11],
    "XII.315–331, 344–347", "After the judges come kings. Michael names the second as the recipient of a promise about his throne. The promise survives the captivity in Babylon.");
  person("temple", 1252, 581, "David’s heir", "Builder of the temple", "royal", [11],
    "XII.331–343", "David’s immediate successor, famed for wealth and wisdom, moves the ark of God from tents to a temple. Michael distinguishes this son from the king foretold for the distant future.");
  tie("israel", "david", "ancestor", "XII.267–269, 315–330 · Michael moves from Israel’s descendants in Canaan to the royal line.");
  tie("david", "temple", "parent", "XII.331–334 · David’s next son builds the temple.");
  person("mary", 1038, 709, "Mary", "The second Eve", "garden", [6, 11],
    "X.179–191 · XII.368–382", "The narrator names Mary in an aside during the sentence on the serpent. When Michael speaks of a virgin mother, Adam recognizes her as his own descendant.");
  person("father", 1252, 709, "The Father", "The Most High", "heaven", [2, 4, 11],
    "III.280–319 · V.601–615 · XII.368–371", "The Father declares his Son head of the angels. In the heavenly council he foresees the Son taking human nature and becoming the second root of restored humanity.", "god");
  person("son", 1145, 837, "The Son", "Heir to David’s throne", "heaven", [2, 6, 11],
    "III.228–250, 282–298 · X.179–191 · XII.325–330, 358–382, 411–424",
    "The Son volunteers to die for humankind. Michael describes his future birth, the throne he inherits and his victory over death. This card gathers the speaker in Heaven and the child born of Mary.", "god");
  tie("eve", "mary", "ancestor", "X.183 · XII.379–382, 620–623 · Mary descends from the first couple.", [[899, 240], [899, 709]]);
  tie("david", "son", "ancestor", "XII.323–330, 357–371 · The long succession ends in the Messiah’s claim to the throne.", [[1038, 641], [1145, 641], [1145, 789]]);
  tie("mary", "son", "parent", "X.183 · XII.379–382 · Adam recognizes the virgin as the mother of the Son.", [[1038, 785]]);
  tie("father", "son", "divine", "V.603–606 · XII.368–369 · Michael distinguishes the virgin mother from the power of the Most High.", [[1252, 785]]);

  const words = (x, y, text, size = 19, italic = false) => ({ at: [x, y], text, size, italic });
  const ink = (points, fill = "trim") => ({
    path: "M" + points.map(p => p.map(round).join(" ")).join("L") + "Z", stroke: "pen", weight: 1.2, fill,
  });
  const key = [
    ink([[79, 658], [87, 658], [87, 704], [102, 704], [102, 712], [96, 712], [96, 719],
      [102, 719], [102, 728], [87, 728], [87, 734], [79, 734]]),
    ink(ring(83, 647, 22, 22, 32)), ink(ring(83, 647, 14, 14, 32), "paper"),
    ink(box(74, 672, 18, 5)), ink(box(74, 698, 18, 5)),
  ];
  const chain = times(5, i => {
    const w = i % 2 ? 6 : 15, y = 643 + 18 * i;
    return [ink(ring(181, y, w, 19, 20)), ink(ring(181, y, w - 4, 14, 20), "paper")];
  }).flat();
  const vignettes = [
    { name: "The key", ...cite("II.746–779, 871–889", "At the gates Sin tells her father of her birth and the charge he wants her to break. " + open.note),
      marks: [words(240, 118, "Sin at the gates", 25), ...key, words(83, 765, "II.871", 16)] },
    { name: "The chain", ...cite("X.301–350, 384–390", bridge.note + " Satan greets them both as his children."),
      marks: [...chain, words(181, 765, "X.301", 16)] },
    { name: "Sin’s account of the births", ...cite("II.763–805", "Sin says she bore Death by Satan and the hounds by Death."),
      marks: [words(240, 301, "Father and daughter", 18, true), words(240, 473, "Death rapes Sin", 18, true)] },
    { name: "A double address", ...cite("X.384–390", "Satan’s greeting confirms the double kinship that Sin described at the gate."),
      marks: [words(240, 837, "“Son and Grandchild both”", 26, true), words(240, 873, "Satan at the bridge   ·   X.384", 18)] },
    { name: "The marriages", ...cite("XI.587–627, 683–710", "Michael corrects Adam’s first impression of the marriages. The seventh from Adam protests against the violence of the age."),
      marks: [words(687, 118, "What Adam sees", 25), words(687, 762, "One man speaks against them", 19, true)] },
    { name: "A second stock", ...cite("XII.6–17, 145–155, 323–330", "Michael turns from showing Adam his children to telling him about the promised heir."),
      marks: [words(1145, 118, "The line of promise", 25)] },
  ];
  // Each reading follows one disputed bond, inheritance or succession.
  // Limits in Michael’s testimony matter here. A route can visit rivals
  // and witnesses as well as the people joined by a descent arrow.
  const reading = (name, time, note, tint, steps) => {
    const visits = steps.map(([id, locator, label, note]) => ({
      id: name.split(" ")[0].toLowerCase() + "/" + id, place: nodes.find(n => n.id === id).name, label, ...cite(locator, note),
    }));
    return { name, time, note, tint, major: true, visits, stops: visits.map(v => v.place), refs: [0] };
  };
  const routes = [
    reading("Births at the threshold", "II.746–809", "Sin answers a stranger’s challenge by naming him twice as a father. The last birth keeps repeating.", rust, [
      ["satan", "II.737–758", "A likeness denied", "The stranger who disowns her is the very source of Sin’s first appearance. She remembers the opening in his head."],
      ["sin", "II.759–777", "An image loved", "The host recoils and then grows familiar with her. Her father, seeing his likeness, fathers a child before the war."],
      ["death", "II.778–789", "A name echoed", "The child forces his way out in Hell. His mother cries out the name that the caves send back."],
      ["hounds", "II.790–805", "The children return", "Death’s assault leads to a brood that repeatedly re-enters Sin’s body. She calls him her enemy and her son in the same breath."],
    ]),
    reading("Rivals for allegiance", "V.601–670 · II.850–889 · X.384–410, 585–637", "Satan rejects the rule of one Son and sets his own children over Earth. The Father predicts an end to their power.", keeper, [
      ["father", "V.601–615", "A decree", "Raphael reports the Father’s command that all the angels acknowledge the Son’s authority."],
      ["son", "V.603–610, 657–665", "Anointed head", "The Son’s place at the Father’s right hand makes Satan feel diminished."],
      ["satan", "V.666–670 · X.384–405", "A rival grant", "The rebel who refuses obedience later sends his own offspring to rule the Earth as his deputies."],
      ["sin", "II.850–870 · X.585–609", "The daughter’s choice", "At the gate Sin appeals to the claims of paternity. In Eden she assigns Death his food and reserves human thoughts and actions for herself."],
      ["death", "X.591–613, 628–637", "The limit of empire", "Death finds even Earth too small for his appetite. The Father foresees the Son hurling the pair back through Chaos."],
    ]),
    reading("Brothers at the altar", "XI.422–710", "Michael teaches Adam to see the first murder again in the wars of a later generation. One dissenter escapes.", "#965d2b", [
      ["adam", "XI.422–431", "A field in two parts", "Adam opens his eyes on tillage beside sheepfolds. A single altar marks the boundary."],
      ["shepherd", "XI.436–443", "The chosen gift", "The shepherd gives the best of the flock. The fire comes to his sacrifice alone."],
      ["reaper", "XI.444–457", "A blow between brothers", "The rejected giver strikes the accepted one. Michael discloses that both will come from Adam."],
      ["daughters", "XI.581–592, 607–615", "The line that survives", "The women whose songs delight Adam come from the tents of the killer’s descendants."],
      ["hillmen", "XI.574–580, 621–627", "The marriages", "Men once occupied with freedom and peace join the women from the tents."],
      ["giants", "XI.674–697", "An act multiplied", "Adam recognizes the first crime in the warriors’ slaughter of their fellows. Michael identifies the warriors as the children of those marriages."],
      ["seventh", "XI.665–671, 700–710", "A different end", "The man who risks death by speaking for justice is the one spared it. Michael gives Adam his place in the family."],
    ]),
    reading("Families after the water", "XI.719–878 · XII.6–172, 267–269", "A single surviving household becomes many tribes. Michael narrows his account again to one family moving toward Egypt.", green, [
      ["builder", "XI.719–737, 861–878", "From one man", "The last man into the vessel emerges with his household. Adam now understands that descendants will survive."],
      ["wife", "XI.735–737, 818–823", "The household counted", "The builder enters with his family. The count of wives includes his own."],
      ["wives", "XI.735–737, 861–867", "Three more couples", "The three sons also have wives. The eight leave the ark beneath a sign of peace."],
      ["sons", "XII.6–24, 101–104", "A second stock", "Michael resumes with families and tribes, later singling out an unnamed son who dishonours the builder."],
      ["abraham", "XII.111–138", "A promise to children", "One man leaves his kindred. The land he reaches belongs by promise to his descendants."],
      ["isaac", "XII.151–155, 267–269", "A name withheld", "The son is first counted between the patriarch and the grandson. Michael names him only while explaining Israel."],
      ["israel", "XII.153–160, 267–269", "One name, many people", "The grandson leaves Canaan with a family of twelve sons. The people who later return bear his name."],
      ["younger", "XII.160–172", "A son provides refuge", "A younger son’s position lets him invite his father into Egypt. A later ruler fears the growth of their people."],
    ]),
    reading("Whose son will reign?", "X.179–191 · XII.145–155, 320–424", "Adam must distinguish David’s immediate heir from the Son promised to Eve and Abraham. Michael brings the human and divine claims together.", purple, [
      ["eve", "X.179–191 · XII.620–623", "The woman’s seed", "The serpent’s sentence gives Eve a promise to carry out of the garden."],
      ["abraham", "XII.145–152", "The blessing", "Michael identifies the deliverer who will bruise the serpent with the seed through whom all nations receive blessing."],
      ["david", "XII.320–330", "The throne", "The promise to the second king concerns a reign without end. The speaker explicitly recalls Abraham."],
      ["temple", "XII.331–343", "The next son", "A temple follows David’s reign. Its destruction belongs to the long succession before the promised birth."],
      ["mary", "X.183 · XII.368–382", "A mother from Adam", "The narrator has already named Mary. On the hill Adam recognizes the virgin mother as one of his descendants."],
      ["father", "XII.368–371", "The other claim", "Michael identifies the power of the Most High as the child’s sire as he describes the inheritance of a throne."],
      ["son", "III.282–298 · XII.391–424", "A second root", "The descendant of Adam takes Adam’s place at the head of the restored family. Michael explains the victory as obedience through death."],
    ]),
    reading("Reading the bruise", "X.179–191, 490–504, 1029–1044 · XII.383–435", "Satan treats the penalty as a small price for a world. Michael tells Adam that the threatened blow will take away both weapons Satan sent into that world.", "#6f4438", [
      ["son", "X.179–191", "The sentence", "The Son sets two lines of offspring at odds. The narrator steps forward in time to identify the judge himself with the future victor."],
      ["satan", "X.490–504", "A cheap purchase", "Satan tells his peers what the sentence will cost him. He makes light of the bruise and expects the assembly to applaud."],
      ["eve", "X.979–991", "No heirs for Death", "Eve thinks staying childless will deny Death the chance to feast on their descendants."],
      ["adam", "X.1029–1044 · XII.383–385", "The cost of that refusal", "Adam points out that without children the enemy will escape. He later asks Michael where the fight will take place."],
      ["sin", "XII.386–400, 429–432", "Beyond a duel", "Michael directs Adam to the undoing of Satan’s work in humanity. Sin is the first of the two weapons he names."],
      ["death", "XII.420–435", "The other weapon", "Death cannot hold the Son in the grave. Michael says that this loss of power is part of the blow to Satan’s head."],
    ]),
  ];
  return { ...common, id: id + "-kin", name: "Sin’s account at the gate",
    note: "Start with Satan. The line to Sin makes Death his grandson. The first incest mark makes Death his son as well. Sin describes the second union as rape. Follow Adam’s children from the altar to the ark, then read Michael’s account of the promised heir. Broken arrows pass over unnamed generations.",
    geography: { chart: "genealogy", sources: witnesses, cartouche: [700, 51], nodes, unions, edges, vignettes, houses: [
      { id: "traveller", name: "Traveller", color: rust }, { id: "keepers", name: "Gatekeepers", color: keeper },
      { id: "hounds", name: "Hounds", color: "#79552a" }, { id: "garden", name: "Eden", color: green },
      { id: "tents", name: "Tents and giants", color: "#965d2b" }, { id: "ark", name: "The ark", color: "#346479" },
      { id: "promise", name: "Abraham", color: "#536936" }, { id: "royal", name: "David", color: purple },
      { id: "heaven", name: "Heaven", color: "#38548c" }] },
    books: book("Sin tells her family history in II.746–814. The key and chain mark the two ends of the crossing. Michael shows Adam descendants in XI and speaks of later generations in XII. Rows group scenes and can skip generations. A single marriage sign joins the three sons to their wives and another joins the two groups at the wedding feast. The men of the hills have no stated father. The arrow from the Father marks divine sonship, the arrow from Mary human birth.", routes) };
}

// The kit checks literal points. Keep the names in the final files so that
// routes, labels and the vertices they share continue to move together.
function emit(sheet, dir) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const names = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point.join(), name]));
    const anchor = p => names.get(p.join()) || p;
    const read = file => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const places = read("places.json"), geography = read("geography.json"), passages = read("passages.json");
    for (const place of Object.values(places.settlements)) place.at = anchor(place.at);
    for (const part of [...geography.structures, ...geography.lines]) part.points = part.points.map(anchor);
    for (const p of passages) if (p.via) p.via = p.via.map(anchor);
    writeJSON(spec, { ...read("map.json"), anchors: sheet.anchors });
    writeJSON(path.join(dir, "places.json"), places);
    writeJSON(path.join(dir, "geography.json"), geography);
    writeJSON(path.join(dir, "passages.json"), passages);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  if (bytes >= limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, bytes, "/", limit);
}
const build = { [id]: section, [id + "-timeline"]: chronology, [id + "-bridge"]: readings, [id + "-kin"]: family };
if (process.argv[2]) emit(build[path.basename(process.argv[2])](), process.argv[2]);
else for (const [key, make] of Object.entries(build)) emit(make(), path.join(__dirname, "../../data", key));
