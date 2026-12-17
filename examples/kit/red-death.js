// A cutaway scene: the seven rooms of Poe's "The Masque of the Red Death".
// node examples/kit/red-death.js && node tools/build.js --spec .scratch/kit/red-death/map.json --out .scratch/red-death.html
const K = require("../../tools/kit/shapes");
const F = require("../../tools/kit/figures");
const B = require("../../tools/kit/buildings");
const { finish } = require("../../tools/kit/write");

const SCALE = 3.2; // everyone indoors is drawn at this size
const FLOOR = 598, TOP = 306, SLAB = 624, CELLAR = 724; // the levels of the building
const LEFT = 172, WALL = 8;

// 1. The rooms, west to east, with the colours Poe gives them. The black room has scarlet glass.
const ROOMS = [
  { name: "Black", w: 186, hue: "#4a4146", drape: "#2b2528", glass: "#c22f2c" },
  { name: "Violet", w: 126, hue: "#b9a3c4", drape: "#75598a", glass: "#8a5fa8" },
  { name: "White", w: 126, hue: "#eeeae0", drape: "#d2cbbc", glass: "#fbfaf4" },
  { name: "Orange", w: 126, hue: "#e6b679", drape: "#c47a34", glass: "#e88f2e" },
  { name: "Green", w: 126, hue: "#a9bd94", drape: "#5f7f54", glass: "#5f9a5a" },
  { name: "Purple", w: 126, hue: "#bd93a8", drape: "#7d3f62", glass: "#9b3f78" },
  { name: "Blue", w: 176, hue: "#9db9cc", drape: "#44698a", glass: "#3f7fb0" },
];
let x = LEFT;
for (const r of ROOMS) { r.left = x + WALL; r.right = r.left + r.w; r.mid = r.left + r.w / 2; x = r.right; }
const RIGHT = x + WALL;
const room = Object.fromEntries(ROOMS.map((r) => [r.name, r]));

// 2. Outside: night, hills, an emptied village on each side.
const hill = K.smooth([[0, 500], [60, 470], [130, 478], [240, 520], [700, 560], [1150, 516], [1270, 474], [1340, 462], [1400, 480]], 20);
const outside = [
  K.shape(K.box(0, 0, 1400, 640), "interior", "#8c93a1"),
  K.shape([[0, 250], ...K.smooth([[0, 250], [300, 226], [700, 250], [1100, 222], [1400, 246]], 40), [1400, 640], [0, 640]], "interior", "#a3a5aa"),
  K.moon(330, 92, 24), K.cloud(250, 118, 120, 11, "#b9bac0"), K.cloud(60, 176, 92, 9, "#b3b4ba"), K.cloud(960, 112, 104, 10, "#b3b4ba"), K.cloud(1130, 176, 130, 11, "#b9bac0"),
  K.ground(hill, 640, { tint: "#8e8a76" }),
  [[36, 1], [74, 0.9], [112, 1]].map(([a, s]) => B.house(a, K.heightAt(hill, a) + 2, { scale: s, lit: false, tint: "#a89c84", roofTint: "#5f5048" })),
  [[1330, 1], [1366, 0.9]].map(([a, s]) => B.house(a, K.heightAt(hill, a) + 2, { scale: s, lit: false, tint: "#a89c84", roofTint: "#5f5048", tilt: 4 })),
  F.tree(20, 500, { kind: "bare", scale: 1.2 }), F.tree(1380, 496, { kind: "bare", scale: 1.3, seed: 9 }), F.bird(96, 400, { scale: 1.2 }), F.bird(60, 424, { scale: 0.9, flip: true }), F.bird(1350, 396, { flip: true }),
];

// 3. The abbey: towers and roofs behind, then one long block to cut the rooms from.
const abbey = [
  [[430, 150], [700, 190], [970, 150]].map(([a, w]) => K.roof(a - w / 2, 282, w, 46, { style: "hip", tint: "#625a64" })),
  B.tower(214, 300, { w: 60, h: 130, top: "cone", gate: false, lit: false, windows: 2 }), B.tower(1186, 300, { w: 60, h: 130, top: "cone", gate: false, lit: false, windows: 2 }),
  K.wall(LEFT, 282, RIGHT - LEFT, SLAB - 282, { tint: "#c8bca4" }), K.battlement(LEFT - 4, 282, RIGHT - LEFT + 8, { h: 9, n: 34, tint: "#c8bca4" }),
];

// 4. One room: its wall, the fire in the corridor behind the glass, the hangings, a gilt ornament.
// Poe says there was no lamp or candle in any of them, only the braziers outside the windows.
const chamber = (r) => {
  const w = 34, top = TOP + 74, dark = r.name === "Black";
  return [
    K.shape(K.box(r.left, TOP, r.w, FLOOR - TOP), "cutaway", r.hue),
    K.shape(K.opening(r.mid - w / 2 - 4, top - 6, w + 8, 152, "pointed"), "interior", dark ? "#6b5a5c" : "#e9dfc8"),
    K.shape(K.opening(r.mid - w / 2, top, w, 146, "pointed"), "interior", "#3a3230"), F.brazier(r.mid, top + 145, { scale: 3.4 }),
    K.window(r.mid - w / 2, top, w, 146, { tint: r.glass }), F.fire(r.mid, top + 106, { scale: 2.6 }),
    K.shape([[r.mid - w / 2, FLOOR - 46], [r.mid + w / 2, FLOOR - 46], [r.mid + r.w * 0.3, FLOOR], [r.mid - r.w * 0.3, FLOOR]], "glass", r.glass),
    F.curtains(r.mid, TOP, { w: r.w, h: dark ? 290 : 250, tint: r.drape, swags: dark ? 4 : 3 }),
    [-1, 1].map((s) => ornament(r.mid + s * r.w * 0.3, TOP + 24)),
    K.shape(K.box(r.left, FLOOR - 5, r.w, 5), "interior", r.drape),
  ];
};
const ornament = (a, y) => [K.line([[a, y - 20], [a, y]], 0.6), K.shape([[a, y], [a + 6, y + 10], [a, y + 24], [a - 6, y + 10]], "metal", "#d9a93c"), K.shape(K.ring(a, y + 27, 3, 3, 8), "metal", "#d9a93c")];
// The walls between rooms stop above open doorways 104 high.
const piers = ROOMS.slice(1).map((r) => [K.shape(K.box(r.left - WALL, FLOOR - 104, WALL, 104), "interior", F.shade(r.drape, 0.7)), K.shape(K.box(r.left - WALL, TOP, WALL, FLOOR - TOP - 104), "masonry", "#b3a78f")]);

// 5. The guests. They have drawn back to the walls, so the middle of every room is clear.
const who = (r, at, o) => F.person(r.left + at * r.w, FLOOR, { scale: SCALE, ...o });
const guests = [
  who(room.Purple, 0.12, { dress: "gown", tint: "#8d4f74", hat: "horns", pose: "reach", flip: true }), who(room.Purple, 0.86, { tint: "#6d5a78", hat: "jester", pose: "cheer" }),
  who(room.Green, 0.13, { dress: "cloak", tint: "#7f9160", hat: "plume", mask: true }), who(room.Green, 0.87, { dress: "gown", tint: "#4f7a5d", hat: "long", pose: "spread", flip: true }),
  who(room.Orange, 0.12, { tint: "#b0603f", pose: "hold", hold: "lute", hat: "cap" }), who(room.Orange, 0.88, { dress: "robe", tint: "#c98b3f", hat: "turban", pose: "reach", flip: true }),
  who(room.White, 0.12, { dress: "gown", tint: "#f4efe2", hat: "pointed", hatTint: "#e4dcc8", mask: true }), who(room.White, 0.88, { dress: "robe", tint: "#d9d2c2", hat: "hood", flip: true }),
  who(room.Violet, 0.14, { pose: "run", tint: "#7d5f8e", hat: "helmet", flip: true }), who(room.Violet, 0.86, { dress: "gown", tint: "#9a7fb0", hat: "bun", mask: true, pose: "reach", flip: true }),
  who(room.Blue, 0.6, { tint: "#5f7f9a", hat: "brim", dress: "cloak", flip: true }), who(room.Blue, 0.76, { dress: "gown", tint: "#7fa0b8", pose: "reach", flip: true }), who(room.Blue, 0.9, { dress: "robe", tint: "#4f6f8a", hat: "bonnet", flip: true }),
];
const crowds = ROOMS.slice(1).map((r) => [0.2, 0.8].map((at, i) => F.crowd(r.left + at * r.w, FLOOR - 6, { scale: 2.5, w: (r.w * 0.36) / 2.5, n: r.w > 150 ? 4 : 3, rows: 1, tint: F.shade(r.drape, 0.8), seed: Math.round(r.left) + i })));

// 6. The two who matter, drawn where the story starts and where it ends.
const death = (a, flip) => [
  F.person(a, FLOOR, { scale: SCALE * 1.16, dress: "robe", tint: "#ddd6c6", hat: "hood", hatTint: "#cfc7b4", skin: "#f3efe4", flip }),
  [[-3, 30], [4, 22], [-1, 14], [2, 40], [5, 34]].map(([b, c]) => K.shape(K.ring(a + b, FLOOR - c, 1.5, 2.2, 7), "interior", "#a3221f")),
];
const prince = { scale: SCALE, dress: "cloak", tint: "#7d2f45", hat: "crown", hose: "#4a3350" };
const black = room.Black;
const actors = [
  F.person(room.Blue.left + 76, FLOOR, { ...prince, pose: "point", flip: true }), death(room.Blue.left + 30, true),
  F.clock(black.left + 27, FLOOR, { scale: 4.6 }), death(black.left + 74),
  F.person(black.left + 138, FLOOR, { ...prince, pose: "lie", flip: true }), K.place(K.group(F.HELD.dagger(0, 0)), black.left + 96, FLOOR - 3, { scale: 0.7, turn: 80 }),
];

// 7. Below: the stores, and the plan of the suite drawn on the earth.
const bays = K.times(8, (i) => ({ left: LEFT + 10 + i * 130.5, w: 122 }));
const things = [(a, y) => [-16, 0, 16].map((d) => F.barrel(a + d * 1.6, y, { scale: 2.6 })), (a, y) => F.shelf(a, y, { scale: 2.4, of: "bottles", w: 34, rows: 4 }), (a, y) => [-30, -6, 18].map((d) => F.sack(a + d, y, { scale: 2.6 })), (a, y) => [F.crate(a - 14, y, { scale: 3 }), F.crate(a + 14, y, { scale: 2.6 }), F.crate(a - 12, y - 24, { scale: 2.2 })]];
const stores = [K.shape(K.box(LEFT, SLAB, RIGHT - LEFT, CELLAR - SLAB + 8), "foundation", "#97a09c", "brick"), bays.map((b, i) => [K.shape(K.opening(b.left, SLAB + 8, b.w, CELLAR - SLAB - 8, "vault"), "interior", "#d8cba9"), things[i % 4](b.left + b.w / 2, CELLAR)])];

// 8. The plan: "a sharp turn at every twenty or thirty yards", so the suite is a zigzag,
// with the closed corridor and its tripods following on both sides.
const PLAN = { top: 750, h: 184 }, lean = (i) => (i % 2 ? 15 : -15);
const plan = ROOMS.map((r, i) => ({ r, at: [268 + i * 144, PLAN.top + 94] }));
const cell = ([a, b], w, h, i) => K.place(K.shape(K.box(-w / 2, -h / 2, w, h), "interior"), a, b, { turn: lean(i) }).structures[0].points;
const strip = [
  K.shape(K.box(LEFT, PLAN.top, RIGHT - LEFT, PLAN.h), "interior", "#efe4c8"),
  plan.map(({ at }, i) => K.shape(cell(at, 154, 88, i), "interior", "#cdc1a6")),
  plan.map(({ r, at }, i) => K.shape(cell(at, 146, 52, i), "masonry", r.name === "Black" ? "#2b2528" : r.hue)),
  plan.map(({ r, at }, i) => [-1, 1].map((s) => [K.place(K.shape(K.box(-9, s * 26 - 1.6, 18, 3.2), "interior", r.glass), ...at, { turn: lean(i) }), K.place(K.shape(K.ring(0, s * 35, 4, 4, 8), "metal", "#e08a35"), ...at, { turn: lean(i) })])),
];

const scene = K.group(outside, K.ground([[0, 606], [1400, 606]], 960, { tint: "#8f8068" }), K.strata([[0, 664], [1400, 664]], 960, [0, 120], { tints: ["#857660", "#786a57"], seed: 4 }), abbey, stores, ROOMS.map(chamber), piers, crowds, guests, actors,
  B.gatehouse(1294, 606, { w: 64, h: 150 }), K.wall(74, 478, 34, 128, { tint: "#b3a78f" }), K.battlement(71, 478, 40, { tint: "#b3a78f", n: 3 }),
  F.person(1362, 606, { scale: 2.4, pose: "lie", tint: "#8d8069" }), F.person(60, 606, { scale: 2.4, pose: "lie", tint: "#7c7466", flip: true }), strip);

const PG = "https://www.gutenberg.org/cache/epub/1064/pg1064.txt";
const order = ["Blue", "Purple", "Green", "Orange", "White", "Violet", "Black"].map((n) => n + " room");
const spot = (n) => [room[n.split(" ")[0]].mid, FLOOR - 10];
module.exports = {
  id: "red-death", name: "Prince Prospero’s Abbey", title: "The Masque of the Red Death", author: "Edgar Allan Poe", category: "Gothic",
  note: "Poe gives the number, order, colours, windows, fires and furnishings of the rooms, and says that the blue room is the most easterly and the black the most westerly. Their sizes, the outside of the abbey, the cellars and the costumes are drawn freely. The upper picture pulls the winding suite out into a straight line, so that all seven rooms can be seen at once. It shows two moments: the prince challenging the masked figure in the blue room, and his death in the black one.",
  sources: [PG],
  geography: { chart: "elevation", horizon: 958, cartouche: [700, 92], scale: { label: "Seven rooms drawn in one line" }, allEstimated: true },
  scene,
  places: {
    settlements: Object.fromEntries(order.map((n) => [n, { at: spot(n), offset: [0, 28] }])),
    titles: {
      "The suite from above, with a sharp turn at every twenty or thirty yards": { at: [700, 769], size: 13, kind: "chamber" },
      "A closed corridor follows the rooms, and a tripod of fire stands outside each window": { at: [700, 921], size: 11.5, kind: "chamber" },
      "West": { at: [204, 769], size: 11, kind: "polity" }, "East": { at: [1196, 769], size: 11, kind: "polity" },
    },
    // Names that appear when the reader comes closer.
    details: {
      "The ebony clock": { at: [black.left + 27, 470], minZoom: 1.8, offset: [0, -42] },
      "The masked figure": { at: [black.left + 74, 540], minZoom: 2, offset: [0, -6] },
      "Prospero’s dagger": { at: [black.left + 98, 594], minZoom: 2.4, offset: [8, -14] },
      "Gate with its bolts welded": { at: [1294, 520], minZoom: 1.8, offset: [0, -8] },
      "Wine from the stores": { at: [bays[1].left + 61, 700], minZoom: 2, offset: [0, -4] },
    },
  },
  passages: order.slice(1).map((to, i) => ({ from: order[i], to, via: [[(spot(to)[0] + spot(order[i])[0]) / 2, FLOOR - 10]], mode: "land" })),
  books: [{
    title: "The Masque of the Red Death", sources: [PG],
    routes: [
      { name: "The masked figure", stops: order, refs: [0], time: "Midnight, in the fifth or sixth month of the seclusion", note: "The stranger, dressed as a victim of the plague, passes within a yard of the prince and walks at the same slow pace through all seven rooms. He turns at the far end of the black one." },
      { name: "Prince Prospero", stops: order, refs: [0], time: "The same night", note: "When the figure has reached the violet room the prince runs after it through the six rooms with a drawn dagger. He falls dead on the black carpet." },
      { name: "The revellers", stops: order.slice(-2), refs: [0], time: "The same night", note: "A crowd of guests rushes into the black room and seizes the figure by the clock. There is nobody inside the grave clothes, and one by one they all die." },
    ],
  }],
};
if (require.main === module) finish(module.exports);
