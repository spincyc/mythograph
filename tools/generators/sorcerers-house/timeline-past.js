// The Past Comes Last, the upper line: nine things that happened before the first letter, each in
// the light by which somebody saw it. A page number stands beside what a picture takes from the
// book. Shapes and positions only.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, OPAL, BEYOND, LOOKS, mix, cut, folk, opalFringe, opalEdge } = require("./common");
const { flat, slight, cutOut, dashes } = require("./genealogy-paper");
const { RED, PALE, broken, cord, lit } = require("./timeline-strings");
const { group, place, times, dice } = K;
const { facet, pen, strokes, limb, circle, joined } = P;

const GROUND = 254, NAMES = 92, LINE = [34, 1366];
const AT = { "murray-photograph": 109, "martha-elopes": 244, "orphanage-twins": 405, "ambrosius-murder": 547, "nicholas-house-vacated": 684, "skotos-strip-assembled": 843, "cellmates": 1016, "skotos-funeral": 1163, "iron-mike-greek": 1292 };
// The foot of the door through which Martha goes.
const DOOR = [AT["martha-elopes"] + 57, GROUND];
const TWINS = ["murray-photograph", "martha-elopes", "orphanage-twins"];
// Nobody tells what came first here, so the ground itself is broken.
const GAPS = [["orphanage-twins", "ambrosius-murder"], ["ambrosius-murder", "nicholas-house-vacated"], ["nicholas-house-vacated", "skotos-strip-assembled"], ["skotos-funeral", "iron-mike-greek"]];
const WORDS = { "nicholas-house-vacated": { wrap: 14 }, "iron-mike-greek": { wrap: 22 }, cellmates: { wrap: 14 } };

const DARK = "#1a181d", WOOD = "#5b4028", GOLD = "#e8bf52", LAMP = "#ffd98a", OAK = "#b58a55", RAG = "#c3b69c";
const box = (x, y, w, h, tint) => flat(K.box(x, y, w, h), tint);
const set = (part, x, y, k, flip = false) => place(slight(part, 2 / k, 0.34 / k), x, y, { scale: k, flip });
const bar = (points, w, tint) => facet(limb(points, w, { cap: true }), tint, false);
const flame = (x, y, k = 1) => group(facet(P.flame(x, y, 6 * k, 14 * k), "#ff9b3c"), facet(P.flame(x, y - 1, 3 * k, 8 * k), "#fff3c4"));
const SKY = [[-400, -400], [400, -400], [400, 0], [-400, 0]];
// Light on a wall, in rings that end at the ground.
const light = (x, y, rx, ry, tint = LAMP, rings = 4) => times(rings, (i) => { const u = 1 - (i * 0.9) / rings; return K.shape(cut(P.ellipse(x, y, rx * u, ry * u, 24), SKY), "glow", tint); });
// Only what stands above the ground.
const above = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: cut(s.points, SKY) })).filter((s) => s.points.length > 2) });
const weeds = (x0, x1, seed, tint = "#5f6148", y = 1) => { const rnd = dice(seed); return strokes(times(Math.round((x1 - x0) / 3.4), (i) => { const x = x0 + i * 3.4 + rnd(-1, 1); return [[x, y], [x + rnd(-4, 4), y - rnd(5, 15)]]; }), 1.7, tint); };
// One stick goes through the whole book, and by it one knows the man. Skotos carries it as high as his
// shoulder, with a V on top (p. 217). Under old Nick it is a crutch, with rags knotted round the fork
// (p. 146), and in the end its head is of gold (p. 284).
const staff = (x, y, h, { lean = 0, gold = false, rags = false } = {}) => {
  const top = [x + lean, y - h], tip = (s) => [top[0] + s * 7.6 + lean * 0.15, top[1] - 15], fork = gold ? GOLD : OAK, on = (s, t) => [top[0] + (tip(s)[0] - top[0]) * t, top[1] + (tip(s)[1] - top[1]) * t];
  return group(bar([[x, y], top], 4.4, OAK), [-1, 1].map((s) => bar([top, tip(s)], 4.4, fork)), gold && [facet(circle(...top, 3.8, 8), GOLD), strokes([-1, 1].map((s) => [on(s, 0.2), on(s, 0.95)]), 1.5, "#fff3c4")],
    rags && [bar([[top[0] - 4, top[1] + 3], [top[0] + 4, top[1] + 1]], 4.6, RAG), [-1, 1].map((s) => bar([on(s, 0.3), on(s, 0.72)], 6, RAG)), bar([[top[0] + 3, top[1] + 3], [top[0] + 6, top[1] + 10]], 2.2, RAG)]);
};
// Somebody of whom nobody gives a description: an outline with gaps in it, and dark inside.
const unknown = (parts, { inside = DARK, tint = PALE, w = 1.7 } = {}) => { const g = group(parts), rings = cutOut([g], 1.4, { step: 2.2, slack: 0.9 }); return group(rings.slice(0, 1).map((r) => [facet(r, inside), dashes(r, { tint, w, on: 6, off: 4 })])); };
const SIT = { hip: [0, -36], chest: [2, -66], legs: [[[18, -36], [20, -2]], [[15, -34], [15, -2]]] };
const tree = (x, y, h, w, tint, lean = 0, seed = 3) => { const rnd = dice(seed); return group(facet([[x - w, y], [x - w * 0.36, y - h * 0.12], [x - w * 0.3 + lean, y - h * 0.62], [x + w * 0.3 + lean, y - h * 0.62], [x + w * 0.36, y - h * 0.12], [x + w, y]], tint), [[0, -0.84, 0.17], [-0.12, -0.68, 0.15], [0.13, -0.7, 0.15], [0.02, -0.56, 0.14]].map(([a, b, r]) => facet(times(9, (i) => { const t = (i / 9) * Math.PI * 2, k = h * r * rnd(0.84, 1.14); return [x + lean + a * h + Math.cos(t) * k, y + b * h + Math.sin(t) * k * 0.86]; }), tint))); };

// ── The nine ──
// Each stands on 0, 0 and is at most 136 wide and 156 high.
const scenes = {
  // The parents stiffly erect but smiling, the girls giggling in starched white (p. 243).
  "murray-photograph": () => {
    const stiff = { chest: [0, -77], neck: [0, -7], arms: [[[7, -62], [7, -47]], [[-7, -62], [-8, -47]]] }, shy = { chest: [1, -78], neck: [2, -4], tilt: 8, arms: [[[11, -66], [16, -56]], [[8, -60], [15, -54]]], hem: [-17, 17, -30] };
    return group(light(-4, -78, 74, 82, "#cfd3d8", 3),
      bar([[-56, 0], [-56, -146]], 2.4, "#4a4650"), bar([[46, 0], [46, -146]], 2.4, "#4a4650"), bar([[-60, -146], [50, -146]], 3, "#6b6670"),
      flat([[-52, -145], [42, -145], [41, -10], [56, 3], [-66, 3], [-51, -10]], "#8f9094"), facet(circle(-5, -82, 46, 18), "#b4b5b7"), flat([[-51, -12], [41, -12], [56, 3], [-66, 3]], "#6f7074"),
      set(folk("murray_father", stiff), -18, -5, 1.18), set(folk("murray_mother", stiff), 13, -5, 1.14, true), set(folk("murray_girl", shy), -35, -1, 0.72), set(folk("murray_girl", shy), 29, -1, 0.72, true),
      // The camera.
      strokes([[[61, -48], [53, 1]], [[61, -48], [69, 1]], [[62, -48], [62, 1]]], 2.6, WOOD), box(52, -63, 18, 16, "#3a2a20"), flat([[52, -60], [45, -62], [45, -48], [52, -50]], "#171518"), flat([[66, -66], [74, -62], [76, -40], [68, -44]], "#26232a"));
  },
  // Thelma stands at the window and never sees the man (p. 244).
  "martha-elopes": () => {
    const door = [[31, 0], [31, -112], [48, -124], [65, -112], [65, 0]], g = BEYOND.forest, wood = (pts, tint) => { const p = cut(pts, door); return p.length > 2 && flat(p, tint); };
    return group(light(40, -72, 60, 84, OPAL.green, 3),
      flat([[-68, 0], [-68, -138], [-14, -138], [-14, 0]], "#3b3945"), strokes(times(9, (i) => [[-67, -126 + i * 15], [-15, -126 + i * 15]]), 1.4, "#2b2932"), flat([[-70, -138], [-70, -152], [-22, -152], [-7, -138]], "#24222b"),
      light(-41, -96, 38, 38, LAMP, 3), box(-60, -122, 38, 50, "#f2e3b6"), box(-57, -119, 32, 44, "#e2b765"),
      (() => { const room = K.box(-57, -119, 32, 44), t = set(folk("thelma_young", { tilt: 6, arms: [[[12, -62], [20, -72]], [[-8, -62], [-6, -48]]] }), -45, -33, 0.88); return { ...t, structures: t.structures.map((s) => ({ ...s, points: s.points.every(([a, b]) => a > -57 && a < -25 && b < -75) ? s.points : cut(s.points, room) })).filter((s) => s.points.length > 2) }; })(),
      box(-63, -74, 44, 5, "#f2e3b6"),
      // The way to the other side.
      above(opalEdge(door, { w: 3.4, ray: 15, gap: 6, seed: 9 })), flat(door, g[4]), wood([[20, -72], [80, -72], [80, -40], [56, -52], [42, -44], [20, -54]], g[3]), wood([[20, -40], [44, -46], [56, -38], [80, -44], [80, 2], [20, 2]], g[2]),
      [[37, 2.4], [47, 1.8], [59, 2.8]].map(([x, w]) => wood([[x - w, 0], [x + w, 0], [x + w * 0.7, -140], [x - w * 0.7, -140]], g[0])), wood([[20, -140], [80, -140], [80, -94], [62, -100], [50, -90], [38, -99], [20, -92]], g[1]),
      set(folk("martha", { hip: [-3, -48], chest: [5, -78], tilt: -4, hem: [-22, 9, -25], legs: [[[10, -28], [20, -6]], [[-10, -28], [-24, -10]]], arms: [[[18, -70], [30, -74]], [[-7, -62], [-9, -45]]] }), 3, 0, 1.04),
      box(-19, -45, 24, 17, "#8a5a36"), box(-19, -39, 24, 2, "#5b3821"), pen([[-11, -45], [-11, -49], [-3, -49], [-3, -45]], 1.8, { tint: "#5b3821", press: [1, 1], curved: false }));
  },
  // She took them both to an orphanage here and left them (p. 250).
  "orphanage-twins": () => {
    const baby = (x, y, turn) => place(group(facet([[-15, 0], [-15, -7], [-8, -11], [6, -10], [14, -6], [14, 0], [4, 3], [-8, 3]], "#f8f5ec"), pen([[-9, -10], [-2, -4], [-4, 3]], 1.3, { tint: ICE.crease }), pen([[2, -10], [6, -4], [4, 2]], 1.3, { tint: ICE.crease }), facet(circle(11, -5.4, 5, 10), "#ecd3b2"), pen([[6.6, -9], [11, -11.4], [15, -9]], 2, { tint: "#9b7f4e" })), x, y, { turn });
    return group(flat([[-30, 0], [-30, -146], [66, -146], [66, 0]], "#4b3a37"), strokes(times(42, (i) => { const r = Math.floor(i / 6), x = -27 + (i % 6) * 16 + (r % 2) * 7; return [[x, -138 + r * 17], [x + 10, -138 + r * 17]]; }), 2, "#614c46"), flat([[-36, -146], [-36, -154], [70, -154], [70, -146]], "#6d5650"),
      light(20, -84, 74, 76, LAMP), facet([[2, -8], [2, -88], [8, -104], [26, -112], [44, -104], [50, -88], [50, -8]], "#7f6a5f", false), facet([[7, -8], [7, -84], [45, -84], [45, -8]], "#2e2320", false), facet([[7, -88], [12, -100], [26, -107], [40, -100], [45, -88]], "#f7d98d", false), strokes([[[26, -107], [26, -88]], [[13, -99], [22, -88]], [[39, -99], [30, -88]]], 1.6, "#7f6a5f"), strokes([[[26, -84], [26, -8]]], 1.8, "#59473f"), facet(circle(21, -44, 2.2, 8), GOLD), facet(circle(31, -44, 2.2, 8), GOLD),
      bar([[26, -128], [26, -121]], 2, DARK), flat([[20, -122], [32, -122], [30, -112], [22, -112]], "#fff1c0"),
      flat([[-10, -8], [58, -8], [58, 0], [-10, 0]], "#8d7a6b"), flat([[-10, -8], [58, -8], [58, -6], [-10, -6]], "#b5a08c"),
      baby(36, -10, 0),
      set(folk("martha", { hip: [-6, -48], chest: [9, -73], tilt: 20, neck: [3, -4], hem: [-19, 10, -22], legs: [[[3, -26], [2, -2]], [[-9, -26], [-13, -2]]], arms: [[[22, -56], [30, -40]], [[17, -52], [29, -36]]] }), -38, 0, 1.08), baby(0, -32, 8));
  },
  // Told of by a boy who was not born yet: he strangled his master and threw him in the river (p. 74).
  // Behind them sinks the ring that Bax will find in a catfish. Its stone is red and green (p. 29).
  "ambrosius-murder": () => {
    const robe = { ...LOOKS.musashi, style: "wavy", w: [17, 13, 17], s: 1 }, [rx, ry] = [40, -17], gem = [rx + 3.4, ry - 10.4], stone = (r) => P.diamond(...gem, r, r * 1.05);
    return group(light(4, -78, 74, 80, "#2a9a5f"),
      // His tower on its hill, like a needle (p. 73).
      opalFringe(facet([[41, -66], [45, -124], [48, -152], [51, -124], [55, -66]], BEYOND.spire.near, false), { d: 1.8 }), box(46.6, -112, 2.6, 7, OPAL.gold), facet([[4, -20], [22, -46], [38, -70], [48, -76], [58, -66], [70, -46], [70, -8], [4, -8]], "#1d3a33"),
      facet([[-68, 1], [-66, -10], [-40, -13], [4, -11], [20, -5], [26, 1]], "#1c2b26"), K.shape(circle(...gem, 15, 16), "glow", OPAL.gold), K.shape(circle(...gem, 9.5, 14), "glow", "#fff3c4"),
      pen(times(25, (i) => K.ring(rx, ry, 8.4, 8.4, 24)[(i + 6) % 24]), 3.4, { tint: GOLD, press: [1, 1] }), facet(stone(6.4), GOLD, false), facet([[gem[0], gem[1] - 5], [gem[0], gem[1] + 5], [gem[0] - 4.8, gem[1]]], "#2fc27c", false), facet([[gem[0], gem[1] - 5], [gem[0] + 4.8, gem[1]], [gem[0], gem[1] + 5]], "#e8432c", false),
      strokes([-150, -112, -74, -36].map((a) => [9.5, 14.5].map((r) => [gem[0] + Math.cos((a * Math.PI) / 180) * r, gem[1] + Math.sin((a * Math.PI) / 180) * r])), 1.5, "#fff3c4"),
      facet([[2, 1], [6, -9.4], [26, -10.4], [58, -9.6], [58, 1]], "#2f5a63"), strokes([[[27, -10], [52, -10]], [[24, -6.4], [38, -6.8]], [[43, -5.6], [57, -5.8]], [[30, -3], [50, -3.2]]], 1.8, "#8fc9c4"),
      unknown([set(folk(robe, { hip: [6, -46], chest: [18, -74], tilt: -24, neck: [3, -4], hem: [-10, 20, -2], arms: [[[8, -88], [-2, -78]], [[4, -58], [-6, -66]]] }), 0, -8, 1.02)], { inside: "#23483b" }),
      unknown([set(folk(robe, { hip: [-6, -50], chest: [6, -82], tilt: 12, hem: [-20, 10, 0], arms: [[[20, -82], [34, -84]], [[14, -72], [32, -80]]] }), -32, -10, 1.06)], { inside: "#0f1f1a" }));
  },
  // The white house of the cutaway, seen from the same side: the porch at the left, the chimney, the
  // boarded window in the gable and the kitchen wing. Weeds stand round it (p. 12), and through a
  // window below some children saw a thing with a tray (p. 107).
  "nicholas-house-vacated": () => {
    const at = ([x, y]) => [(x - 473) * 0.3, (y - 640) * 0.3], ring = (pts, tint) => flat(pts.map(at), tint), pane = (x, y, w, h, tint) => ring(K.box(x, y, w, h), tint), runs = (pairs, w, tint) => strokes(pairs.map((p) => p.map(at)), w, tint);
    const boards = ([x, y, w, h]) => [pane(x - 7, y - 7, w + 14, h + 14, "#fffdf6"), pane(x, y, w, h, "#26242a"), flat(joined([[0.1, 0.22], [0.52, 0.4], [0.8, 0.74]].map(([a, b]) => [[x - 6, y + h * a], [x + w + 6, y + h * b], [x + w + 6, y + h * b + 8], [x - 6, y + h * a + 8]].map(at))), "#c9bda3")];
    const X = [500, 526, 58, 74], [cx, foot] = at([530, 600]);
    return group(light(-4, -76, 74, 82, "#c9d2dc", 3), facet(K.ring(-46, -124, 13, 13, 20), "#f8f5ec"),
      pane(338, 366, 22, 50, "#d9d4c8"), pane(335, 361, 28, 9, ICE.white), pane(338, 370, 7, 40, "#aaa598"),
      ring([[222, 562], [272, 544], [272, 556], [222, 573]], ICE.white), pane(228, 572, 6, 54, ICE.white), pane(247, 566, 5, 60, "#c9c4b8"), pane(222, 625, 50, 15, "#d9d4c8"), pane(208, 633, 14, 7, "#aaa598"), runs([[[232, 603], [272, 603]], ...times(5, (i) => [[237 + i * 7.6, 604], [237 + i * 7.6, 626]])], 1.1, "#d9d4c8"),
      ring([[264, 640], [264, 430], [459, 341], [648, 430], [648, 524], [724, 540], [724, 640]], ICE.white), ring([[648, 536], [724, 552], [724, 640], [648, 640]], "#ddd8cb"),
      runs([...times(4, (i) => { const y = 366 + i * 16, r = (y - 350) / 84; return [[459 - 186 * r, y], [459 + 186 * r, y]]; }), ...times(13, (i) => [[266, 436 + i * 15.6], [646, 436 + i * 15.6]])], 0.9, "#cdc7b8"),
      ring([[256, 436], [256, 422], [459, 332], [662, 422], [662, 436], [459, 347]], "#5a5762"), ring([[648, 536], [648, 522], [732, 540], [732, 554]], "#5a5762"),
      boards([396, 394, 28, 26]), [294, 382, 482, 584].map((x) => boards([x, 452, 34, 50])), boards([322, 552, 34, 54]), boards([584, 552, 34, 46]), boards([676, 572, 26, 46]),
      pane(X[0] - 8, X[1] - 8, X[2] + 16, X[3] + 16, "#fffdf6"), pane(...X, "#e2a94f"),
      // A thin shape with a tray.
      flat([[-4.6, 0], [-3.8, -9.6], [-2, -12], [-1.8, -13], [1.4, -13], [1.6, -12], [2.8, -9.8], [7.4, -9], [7.4, -7.6], [2.8, -7.6], [3.4, 0]].map(([x, y]) => [cx + x, foot + y]), DARK), facet(circle(cx - 0.2, foot - 15.6, 2.9, 8), DARK), bar([[cx + 3.6, foot - 9.8], [cx + 8, foot - 9.8]], 1.2, DARK), facet(circle(cx + 6, foot - 12, 2, 8), DARK),
      weeds(-60, 76, 7, "#6f7350"), weeds(-58, 74, 12, "#4d5240"));
  },
  // They met at the shooting range. He bought a tract, and then the land on either side (pp. 103-104).
  "skotos-strip-assembled": () => group(light(0, -80, 76, 78, "#f0b86a"),
    tree(-56, -6, 142, 6, "#26382f", 2, 3), tree(58, -6, 138, 6, "#26382f", -3, 4), tree(-22, -6, 124, 5, "#35503f", 3, 5), tree(24, -6, 128, 5, "#35503f", -2, 6), facet([[-68, 1], [-66, -9], [-20, -13], [26, -11], [68, -8], [68, 1]], "#2b3a2d"),
    set(folk("hardaway", { arms: [[[17, -66], [30, -66]], [[11, -62], [23, -54]]] }), -36, 0, 1.06),
    staff(49, 0, 72), set(folk({ ...LOOKS.zwart, top: "#7a6a4e", fold: "#54472f", legs: "#4a4038", dark: "#332b25" }, { arms: [[[13, -68], [24, -66]], [[-9, -66], [-16, -76]]], tilt: 4 }), 31, 0, 1.04, true),
    // The land, joined piece by piece along the water.
    place(group(flat([[-15, -21], [15, -21], [15, 17], [-15, 17]], ICE.paper), flat([[-15, 8], [-6, 4], [4, 8], [15, 5], [15, 12], [4, 14], [-7, 10], [-15, 14]], "#6f8f9a"), flat([[-5, -17], [5, -17], [5, 1], [-5, 2]], "#8fa36a"), flat([[-13, -16], [-6.4, -17], [-6.4, 2], [-13, 4]], "#b7a66c"), flat([[6.4, -17], [13, -16], [13, 3], [6.4, 1]], "#b7a66c")), 0, -64, { turn: 3 })),
  // Building 19, where he and Shell talked and played checkers until the lights went out (p. 79).
  "cellmates": () => {
    const seat = (x) => group(box(x - 9, -34, 18, 4, "#4c515b"), bar([[x, -30], [x, 0]], 4, "#3b3f48"));
    return group(flat([[-66, 0], [-66, -150], [66, -150], [66, 0]], "#565b66"), flat([[-66, 0], [-66, -12], [66, -12], [66, 0]], "#3e424b"), strokes([...times(5, (i) => [[-65, -132 + i * 24], [65, -132 + i * 24]]), ...times(16, (i) => { const r = Math.floor(i / 4), x = -50 + (i % 4) * 32 + (r % 2) * 16; return [[x, -132 + r * 24], [x, -108 + r * 24]]; })], 1.2, "#484d57"),
      box(-22, -143, 44, 30, "#2f333b"), box(-19, -140, 38, 24, "#a9c0cf"), times(5, (i) => bar([[-15 + i * 7.5, -142], [-15 + i * 7.5, -114]], 2.6, "#24272e")),
      light(0, -56, 56, 56, LAMP, 3), bar([[0, -112], [0, -101]], 1.6, DARK), flat([[-9, -94], [9, -94], [4, -102], [-4, -102]], "#8a8f99"), facet(circle(0, -93, 4, 10), "#fff6d2"),
      seat(-37), seat(37), set(folk("bax", { ...SIT, chest: [4, -65], tilt: 8, arms: [[[14, -52], [25, -46]], [[10, -50], [30, -48]]] }), -37, 0, 1.06), set(folk("shell", { ...SIT, tilt: 6, arms: [[[14, -52], [23, -45]], [[7, -50], [18, -44]]] }), 37, 0, 1.06, true),
      box(-19, -43, 38, 4, "#8f949e"), bar([[0, -39], [0, 0]], 5, "#4c515b"), flat([[-14, -43], [14, -43], [11, -47], [-11, -47]], "#e9dec6"), flat(joined(times(5, (i) => K.box(-11 + i * 5, -46.4 + (i % 2) * 1.4, 2.6, 1.4))), "#8a2f2a"), [[-7, "#c4203a"], [1, DARK], [7, "#c4203a"]].map(([x, t]) => facet(P.ellipse(x, -48, 2.4, 1.5, 8), t)));
  },
  // A closed casket and three people. One was Hardaway, one was Martha, and the third was a little man (pp. 218, 242, 259).
  "skotos-funeral": () => {
    const candle = (x) => group(light(x, -96, 26, 26, LAMP, 2), bar([[x, 0], [x, -72]], 2.4, "#a98a4a"), flat([[x - 6, 0], [x + 6, 0], [x + 2, -5], [x - 2, -5]], "#a98a4a"), box(x - 5, -74, 10, 2.6, "#a98a4a"), box(x - 2, -90, 4, 16, "#f8f5ec"), flame(x, -90, 0.9));
    return group(facet([[-62, 0], [-62, -110], [-44, -140], [0, -156], [44, -140], [62, -110], [62, 0]], "#33262f", false), times(6, (i) => { const x = -53 + i * 19; return flat([[x, -2], [x + 5, -2], [x + 4, -128 + Math.abs(i - 2.6) * 7], [x + 1, -128 + Math.abs(i - 2.6) * 7]], "#43323d"); }), light(0, -84, 60, 66, LAMP, 3),
      candle(-61), candle(24),
      set(folk({ ...LOOKS.hardaway, top: "#3d3a40", fold: "#262429", legs: "#3d3a40" }, { tilt: 14, arms: [[[12, -62], [14, -46]], [[2, -58], [12, -46]]] }), -36, -4, 1.02), set(folk("martha", { tilt: 16, arms: [[[10, -62], [12, -50]], [[3, -60], [12, -50]]], hem: [-12, 13, -27] }), -3, -4, 1.02),
      flat([[-52, 0], [-46, -14], [14, -14], [20, 0]], "#4e2f2a"), flat([[-58, -40], [-48, -46], [16, -46], [26, -40], [22, -14], [-54, -14]], "#8a5a34"), flat([[-58, -40], [-48, -46], [16, -46], [26, -40]], "#b98450"), strokes([[[-54, -31], [22, -31]]], 1.6, "#5f3b20"), strokes(times(3, (i) => [[-44 + i * 22, -26], [-30 + i * 22, -26]]), 2.6, GOLD),
      opalFringe(set(folk("zwart", { tilt: 6, arms: [[[9, -62], [11, -47]], [[0, -59], [9, -47]]] }), 50, 0, 1.06, true), { d: 2 }));
  },
  // The Greek pays for the supper. The thin man grins, plays with a clothesline and leaves his coffee alone (p. 198).
  "iron-mike-greek": () => {
    const cup = (x, y) => group(flat([[x - 4, y - 7], [x + 4, y - 7], [x + 3, y], [x - 3, y]], "#f8f5ec"), box(x - 3.4, y - 7, 6.8, 1.6, "#3a2517")), night = { ...LOOKS.nicholas, skin: DARK, cast: DARK, hair: DARK, top: DARK, fold: DARK, legs: DARK, dark: DARK, eyes: "#f2e3b6", style: "short" };
    return group(flat([[-66, 0], [-66, -140], [66, -140], [66, 0]], "#8f4a3c"), flat([[-66, 0], [-66, -56], [66, -56], [66, 0]], "#6a332b"), box(-66, -58, 132, 4, "#d9c9a4"), box(-58, -132, 116, 60, "#24303a"), box(-55, -129, 110, 54, "#5b7680"), flat([[-55, -129], [-20, -129], [-44, -75], [-55, -75]], "#6f8c94"), strokes([[[0, -129], [0, -75]]], 3, "#24303a"),
      flat(joined(times(11, (i) => K.box(-66 + i * 12, -8 + (i % 2) * 4, 12, 4))), "#e9dec6"),
      light(4, -79, 62, 80, LAMP, 3), bar([[6, -150], [6, -122]], 1.8, DARK), facet([[-8, -108], [20, -108], [13, -120], [-1, -120]], "#c4513a", false), facet(circle(6, -107, 4.4, 10), "#fff6d2"),
      // The bench behind them.
      flat([[-60, 0], [-62, -60], [-52, -60], [-48, -32], [-26, -32], [-26, 0]], "#33261f"), flat([[62, 0], [64, -60], [54, -60], [50, -32], [30, -32], [30, 0]], "#33261f"),
      set(folk(night, { hip: [0, -38], chest: [2, -72], legs: [[[16, -38], [18, -2]], [[13, -36], [13, -2]]], arms: [[[14, -58], [26, -56]], [[8, -52], [24, -48]]] }), -49, 0, 0.98), pen([[-42.6, -89], [-39.6, -87.4], [-36.6, -90]], 2.2, { tint: "#f2e3b6", press: [0.6, 0.6] }),
      unknown([set(folk("bax", { ...SIT, arms: [[[14, -52], [25, -47]], [[8, -50], [20, -44]]] }), -21, 0, 1.04)], { inside: "#4a3a34" }),
      set(folk("mike", { ...SIT, tilt: 10, arms: [[[15, -56], [17, -68]], [[9, -52], [16, -64]]] }), 42, 0, 1.04, true), facet([[20, -68], [21, -73], [26, -75], [31, -73], [32, -68]], "#d9a24e"), flat([[20, -68], [32, -68], [31, -65], [21, -65]], "#7a3b22"),
      box(-24, -42, 52, 4, "#e9dec6"), bar([[4, -38], [4, 0]], 5, "#a8a498"), cup(-17, -42), cup(-6, -42), cup(24, -42), facet(P.ellipse(9, -43, 8, 2, 10), "#f8f5ec"), strokes([[[5, -44], [9, -49]], [[8, -44], [12, -48]], [[11, -44], [9, -49]]], 1.8, "#f0c85a"),
      pen([[-26, -53], [-31, -46], [-25, -40], [-32, -34], [-27, -28], [-30, -20], [-24, -47]], 1.5, { tint: "#f8f5ec", press: [1, 1] }));
  },
};

// ── The ground, and a mark for each of the nine ──
const mark = ([x, y], big, tint) => group(facet(circle(x, y, big ? 11 : 8, 16), NIGHT.sky[0]), facet(circle(x, y, big ? 9 : 6, 16), PALE), facet(circle(x, y, big ? 5 : 2.8, 12), tint));
function ground() {
  const names = Object.keys(AT), last = names.length - 1, gap = (a, b) => GAPS.some(([p, q]) => p === a && q === b);
  return names.slice(0, last).map((a, i) => { const b = names[i + 1], ends = [[AT[a] + 11, GROUND], [AT[b] - 11, GROUND]], l = K.dist(...ends); return gap(a, b) ? broken([[0, l]], ends, { w: 3.2, tint: PALE }) : flat(K.box(ends[0][0], GROUND - 1.6, l, 3.2), PALE); }).concat(flat(K.box(LINE[0], GROUND - 1.6, AT[names[0]] - 11 - LINE[0], 3.2), PALE));
}
const paint = (show) => group(Object.entries(AT).map(([e, x]) => show(e, place(group(scenes[e]()), x, GROUND))), ground(), Object.entries(AT).map(([e, x]) => show(e, mark([x, GROUND], TWINS.includes(e), TWINS.includes(e) ? RED.bright : DARK))));

// ── Two sisters: a cord comes apart. One strand runs straight down, and one goes round by faerie ──
const other = (x, y) => { const door = [[x + 9, y + 8], [x + 9, y - 8], [x + 25, y - 8], [x + 25, y + 8]]; return group(opalEdge(door, { w: 2.2, ray: 6, gap: 4, seed: 4 }), flat(door, BEYOND.forest[3])); };
const TWO = { x: 1295, top: 345, girls: 405, part: 407, stone: [1253, 481, 40, 42], bride: 528, low: 612, martha: 1255, thelma: 1343 };
function lives() {
  const { x, top, girls, part, stone: [sx, sy, rx, ry], bride, low } = TWO, stone = P.ellipse(sx, sy, rx, ry, 30), g = BEYOND.forest, wood = (pts, tint) => { const p = cut(pts.map(([a, b]) => [a + sx, b + sy]), stone); return p.length > 2 && flat(p, tint); };
  const strand = (points) => { const c = K.smooth(points, 9), ring = limb(c, 5.4); return [facet(limb(c, 9), NIGHT.sky[0], false), facet(ring, RED.bright, false), lit(ring, 3)]; };
  const end = (at) => [facet(circle(...at, 7, 12), NIGHT.sky[0]), facet(circle(...at, 4.8, 10), RED.bright)];
  const girl = { chest: [1, -78], arms: [[[11, -64], [18, -52]], [[-8, -64], [-10, -50]]], hem: [-17, 17, -30] }, go = { hip: [-2, -48], chest: [4, -78], hem: [-18, 11, -26], legs: [[[9, -28], [17, -5]], [[-8, -28], [-19, -8]]], arms: [[[12, -64], [17, -50]], [[-8, -62], [-13, -48]]] };
  const still = { hem: [-12, 13, -27], arms: [[[9, -64], [12, -50]], [[-8, -64], [-9, -50]]] }, small = { ...LOOKS.murray_girl, shoe: "#77777c" };
  return group(
    strand([[x - 2.4, part - 4], [x - 4, part + 7], [x - 12, part + 19], [sx + 20, sy - ry - 8], [sx + 12, sy - ry + 10]]), strand([[sx + 14, sy + ry - 6], [sx + 24, sy + ry + 14], [x - 13, low - 60], [x - 11, low - 30], [x - 11, low - 4]]), end([x - 11, low - 4]),
    strand([[x + 2.4, part - 4], [x + 8, part + 14], [x + 14, part + 50], [x + 14, bride], [x + 13, low - 40], [x + 11, low - 4]]), end([x + 11, low - 4]), cord([x, top], [x, part]),
    // The other country, seen as in the stone of a ring. Nothing grows old in it (p. 249).
    opalEdge(stone, { w: 3.2, ray: 11, gap: 13, seed: 6 }), flat(stone, g[4]), wood([[-60, -13], [-26, -27], [4, -16], [30, -30], [60, -18], [60, 60], [-60, 60]], g[3]), wood([[-60, 18], [-20, 11], [16, 20], [60, 10], [60, 60], [-60, 60]], g[2]),
    [[-29, 2.2], [-17, 1.6], [22, 1.8], [32, 2.4]].map(([a, w]) => wood([[a - w, 60], [a + w, 60], [a + w * 0.7, -60], [a - w * 0.7, -60]], g[0])), wood([[-60, -60], [60, -60], [60, -26], [34, -32], [20, -22], [4, -34], [-12, -28], [-28, -36], [-60, -24]], g[1]),
    set(folk("martha", go), sx, sy + 33, 0.6),
    // Two girls alike (p. 243). One is a bride, and one is gone (pp. 243-244). At last they are two ages (pp. 243-245).
    [[x - 26, girls], [x + 26, girls], [TWO.thelma, bride], [TWO.martha, low], [TWO.thelma, low]].map(([a, b]) => box(a - 15, b - 0.6, 30, 1.8, NIGHT.ash)),
    set(folk(small, girl), x - 26, girls, 0.62), set(folk(small, girl), x + 26, girls, 0.62, true), set(folk({ ...LOOKS.thelma_young, top: "#f8f5ec", fold: "#cfc9bd" }, still), TWO.thelma, bride, 0.62),
    set(folk("martha", { ...still, arms: [[[11, -64], [18, -54]], [[-8, -64], [-10, -50]]] }), TWO.martha, low, 0.64), set(folk("thelma", { hip: [-3, -50], chest: [6, -78], tilt: 8, neck: [2, -4], hem: [-14, 14, -18], arms: [[[14, -62], [20, -48]], [[8, -58], [17, -48]]], legs: [[[2, -26], [4, -2]], [[-5, -26], [-6, -2]]] }), TWO.thelma, low, 0.68, true));
}
// Every name stands beside the one who bears it, and both sisters are named at both ends.
const words = ({ caption, bride, martha, thelma, agent, widow }) => {
  const first = (name) => name.split(" ")[0], word = (x, y, size = 16.1) => ({ at: [x, y], size, kind: "plain" });
  return {
    ...Object.fromEntries(caption.map((text, i) => [text, word(TWO.x, TWO.top - 30 + i * 18)])),
    [first(martha)]: word(TWO.x - 62, TWO.girls - 23), [first(thelma)]: word(TWO.x + 61, TWO.girls - 23), [bride]: word(TWO.thelma, TWO.bride + 16), [agent]: word(TWO.martha - 4, TWO.low + 18), [widow]: word(TWO.thelma, TWO.low + 18),
  };
};

module.exports = { GROUND, NAMES, LINE, AT, DOOR, WORDS, scenes: paint, mark, staff, unknown, SIT, box, set, bar, flame, weeds, light, other, lives, words };
