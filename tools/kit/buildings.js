// Buildings and cutaways for elevation sheets, to the same measure as
// figures.js: the middle of the thing, its ground, and people 16 units tall.
//
// cutaway() and hull() also return rooms: name, x (the middle), y (the floor),
// left, right, top, w and h, in the sheet's own units. Furnish them with
// table(room.x, room.y, { scale }), and the thing stands on the floor.
const K = require("./shapes");
const { shape, line, group, place, box, ring, arc, smooth, comb, serpent, wall, window, door, roof, battlement, opening, times } = K;
const { shade, person } = require("./figures");

const PLASTER = "#e2d0a8", STONE = "#cfc3ab", ROOM = "#f4e6c4", ROOF = "#8a5a3c", LIT = "#f0dca0", PLANK = "#a9773f", HULL = "#7c5329";
const part = (draw) => (x, y, options = {}) => place(group(draw(options)), x, y, options);
// A part that also says where its rooms are.
const roomy = (draw) => (x, y, options = {}) => {
  const { parts, rooms } = draw(options), { scale = 1, flip = false } = options;
  return { ...place(group(parts), x, y, options), rooms: rooms.map((r) => {
    const a = x + (flip ? -r.right : r.left) * scale, b = x + (flip ? -r.left : r.right) * scale;
    return { name: r.name, left: a, right: b, x: (a + b) / 2, y: y + r.y * scale, top: y + r.top * scale, w: b - a, h: (r.y - r.top) * scale };
  }) };
};

// A stack that stands on the slope of a gable w wide and rise high, whose eaves are at y.
const stack = (x, y, w, rise, size = 4.4) => { const on = (a) => y - rise * (1 - Math.min(1, Math.abs(a) / (w / 2))); return shape([[x, y - rise * 1.05], [x + size, y - rise * 1.05], [x + size, on(x + size) + 1], [x, on(x) + 1]], "masonry", "#bfa67c"); };
// roofs: any style of roof(). stuff: any of wall(). lit: yellow windows. tilt leans it.
const house = part(({ w = 30, floors = 1, floor = 20, roofs = "gable", pitch = w * 0.55, stuff = "plain", tint = PLASTER, roofTint = ROOF, chimney = true, lit = true, snow, tilt = 0 } = {}) => {
  const h = floors * floor, n = Math.max(1, Math.round(w / 16)), pane = lit ? LIT : "#6d7f86";
  return place(group(
    wall(-w / 2, -h, w, h, { stuff, tint }), roof(-w / 2, -h, w, pitch, { style: roofs, tint: roofTint, over: 3, courses: true }),
    chimney && roofs === "gable" && stack(w * 0.2, -h, w + 6, pitch),
    snow && shape([[-w / 2 - 3, -h], [0, -h - pitch], [w / 2 + 3, -h], [w * 0.36, -h - pitch * 0.2], [0, -h - pitch * 0.72], [-w * 0.36, -h - pitch * 0.2]], "interior", "#fbf8ee"),
    times(floors, (f) => times(n, (i) => f || i !== Math.floor(n / 2) || n === 1 ? window(-w / 2 + (w * (i + 1)) / (n + 1) - 2.2 + (n === 1 && !f ? w * 0.18 : 0), -h + (floors - 1 - f) * floor + 4.5, 4.4, 7, { style: "flat", tint: pane }) : null)),
    door(n === 1 ? -w * 0.28 : -w / 2 + (w * (Math.floor(n / 2) + 1)) / (n + 1) - 3, -12, 6, 12),
  ), 0, 0, { turn: tilt });
});
const hut = part(({ w = 24, tint = "#c9a871", thatch = "#b79a62" } = {}) => [shape(box(-w / 2, -11, w, 11), "masonry", tint), shape([[-w / 2 - 4, -10], [-w * 0.3, -24], [w * 0.3, -24], [w / 2 + 4, -10], [w * 0.2, -11.4], [0, -10], [-w * 0.2, -11.4]], "interior", thatch), line(comb([-w * 0.4, -12], [w * 0.4, -12], 7, [0, -9]), 0.4, "wall", 1.5), door(-2.6, -9, 5.2, 9, { open: true })]);
// top: "battlement", "cone", "dome", "ruin" or "flat".
const tower = part(({ w = 26, h = 110, top = "battlement", stuff = "brick", tint = STONE, roofTint = "#6a5d58", windows = Math.max(1, Math.round(h / 34)), gate = true, lit = true } = {}) => [
  top === "ruin" ? shape([[-w / 2 - 1, 0], [-w / 2, -h * 0.94], [-w * 0.34, -h], [-w * 0.16, -h * 0.9], [0, -h * 0.95], [w * 0.2, -h * 0.82], [w * 0.36, -h * 0.88], [w / 2, -h * 0.76], [w / 2 + 1, 0]], "masonry", tint, stuff === "brick" ? "brick" : undefined) : wall(-w / 2, -h, w, h, { stuff, tint }),
  top === "battlement" && [shape(box(-w / 2 - 3, -h - 5, w + 6, 6), "masonry", tint), battlement(-w / 2 - 3, -h - 5, w + 6, { tint, h: 5, n: 4 })],
  top === "cone" && roof(-w / 2, -h, w, w * 1.15, { style: "cone", tint: roofTint, over: 3 }), top === "dome" && roof(-w / 2, -h, w, w * 0.6, { style: "dome", tint: "#8aa096", over: 3 }),
  times(windows, (i) => window(-2.6, -h * (top === "ruin" ? 0.7 : 0.88) + (i * h * 0.62) / windows, 5.2, 13, { tint: lit ? "#e9cf8e" : "#4b4038", bars: false })), gate && door(-4, -15, 8, 15),
]);
// A parish church from the side. spire: false gives a square tower.
const church = part(({ w = 84, tint = "#d8cbab", roofTint = "#7d6a5c", spire = true } = {}) => {
  const t = 24, n = 4, s = (w - t) / n;
  return [wall(-w / 2 + t, -30, w - t, 30, { tint }), shape([[-w / 2 + t, -30], [-w / 2 + t, -50], [w / 2 - 4, -50], [w / 2 + 3, -30]], "roof", roofTint), line([[-w / 2 + t, -40], [w / 2 - 1, -40]], 0.4, "wall", 1.5),
    times(n, (i) => [window(-w / 2 + t + s * i + s * 0.3, -24, s * 0.4, 17), shape([[-w / 2 + t + s * i - 1.4, 0], [-w / 2 + t + s * i - 0.8, -22], [-w / 2 + t + s * i + 0.8, -22], [-w / 2 + t + s * i + 1.4, 0]], "masonry", shade(tint, 0.9))]),
    wall(-w / 2, -62, t, 62, { stuff: "brick", tint }), spire ? [roof(-w / 2, -62, t, 46, { style: "cone", tint: roofTint, over: 2, courses: false }), line([[-w / 2 + t / 2, -107], [-w / 2 + t / 2, -117], [-w / 2 + t / 2, -113], [-w / 2 + t / 2 - 3, -113], [-w / 2 + t / 2 + 3, -113]], 1.1)] : battlement(-w / 2 - 1, -62, t + 2, { tint, n: 4 }),
    shape(opening(-w / 2 + 6, -56, 12, 16, "pointed"), "interior", "#5d5148"), line(serpent([0, 1, 2].map((i) => [[-w / 2 + 6.6, -48 + i * 3], [-w / 2 + 17.4, -48 + i * 3]])), 0.5, "wall", 1.5), door(-w / 2 + 7, -18, 10, 18, { style: "pointed" })];
});
// A curtain wall, two towers, a keep and a gate, for the top of a hill.
const castle = part(({ tint = STONE, roofTint = "#6a5d58", flag = "#a5483a" } = {}) => {
  const back = shade(tint, 0.92);
  return [tower(8, 0, { w: 36, h: 92, tint: back, gate: false, windows: 2 }), flag && [line([[8, -102], [8, -124]], 0.9), shape([[8, -124], [24, -120], [8, -115]], "interior", flag)], tower(-34, 0, { w: 18, h: 74, top: "cone", tint: back, roofTint, gate: false, windows: 1 }),
    wall(-62, -38, 124, 38, { tint }), battlement(-62, -38, 124, { tint, h: 5, n: 14 }), [-62, 62].map((x) => tower(x, 0, { w: 24, h: 58, tint, gate: false, windows: 1 })), gatehouse(0, 0, { w: 34, h: 48, tint })];
});
const gatehouse = part(({ w = 44, h = 60, tint = STONE, shut = true } = {}) => { const g = w * 0.4, a = h * 0.56; return [wall(-w / 2, -h, w, h, { tint }), battlement(-w / 2 - 1.5, -h, w + 3, { tint, h: 5, n: 5 }), shape(opening(-g / 2 - 2, -a - 2, g + 4, a + 2), "masonry", shade(tint, 0.86)), shape(opening(-g / 2, -a, g, a), "roof", "#3b2d22"), shut && line(serpent(times(4, (i) => [[-g / 2 + (g * (i + 1)) / 5, -a * 0.86], [-g / 2 + (g * (i + 1)) / 5, 0]])), 0.8), shut && line(serpent([0.25, 0.5, 0.72].map((f) => [[-g / 2, -a * f], [g / 2, -a * f]])), 0.7), [-1, 1].map((s) => window(s * w * 0.36 - 1.6, -h * 0.8, 3.2, 10, { tint: "#4b4038", bars: false }))]; });
const tent = part(({ w = 30, h = 24, tint = "#e9dcbc", stripe, flag } = {}) => [line([[0, -h], [0, -h - 5]], 0.8), flag && shape([[0, -h - 5], [8, -h - 3], [0, -h - 1]], "interior", flag), shape([[-w / 2, 0], [-w * 0.42, -h * 0.3], [0, -h], [w * 0.42, -h * 0.3], [w / 2, 0]], "interior", tint), stripe && [-1, 1].map((s) => shape([[0, -h], [s * w * 0.28, -h * 0.5 + 1], [s * w * 0.34, 0], [s * w * 0.2, 0]], "interior", stripe)), shape([[-w * 0.1, 0], [0, -h * 0.62], [w * 0.12, 0]], "metal", "#5b4938")]);
// The deck is level at height h and the arches stand in whatever is below.
const bridge = part(({ w = 150, h = 26, arches = 3, tint = STONE, hump = 8 } = {}) => {
  const n = arches, s = w / n, up = (x) => -h - hump * Math.cos((Math.PI * x) / w), top = times(13, (i) => { const x = -w / 2 + (w * i) / 12; return [x, up(x)]; });
  const under = times(n, (i) => { const a = w / 2 - s * i - s * 0.12, b = w / 2 - s * (i + 1) + s * 0.12, m = (a + b) / 2; return [[a, 0], ...arc(m, 0, (a - b) / 2, -up(m) * 0.72, 0, -180, 9), [b, 0]]; }).flat();
  return [shape([...top, [w / 2, 0], ...under, [-w / 2, 0]], "masonry", tint, "brick"), shape([...top.map(([x, y]) => [x, y - 5]), ...[...top].reverse()], "masonry", shade(tint, 1.08))];
});
// A wooden landing stage reaching out over water. h is the length of its piles.
const jetty = part(({ w = 80, h = 22, tint = "#b98f5c" } = {}) => [times(Math.round(w / 18) + 1, (i, n) => shape(box(-w / 2 + 3 + ((w - 9) * i) / (n - 1), 3, 3, h), "roof", shade(tint, 0.8))), shape(box(-w / 2, 0, w, 4), "masonry", tint)]);

// ---- opened up ----
// A house with its front taken off. floors: how many, or a list from the ground up of
// how each is divided, e.g. [[1], [0.4, 0.6]]. cellar adds one below ground.
const cutaway = roomy(({ w = 90, floors = 3, floor = 28, roofs = "gable", pitch = w * 0.38, tint = ROOM, skin = "#b9a58a", roofTint = ROOF, cellar = false, attic = false, chimney = true } = {}) => {
  const plan = Array.isArray(floors) ? floors : times(floors, () => [1]), h = plan.length * floor, rooms = [], t = 4;
  const row = (cells, y, height, label) => { const sum = cells.reduce((a, b) => a + b, 0); let a = -w / 2; cells.forEach((c, i) => { const b = a + (w * c) / sum; rooms.push({ name: label + (cells.length > 1 ? "." + (i + 1) : ""), left: a + 1, right: b - 1, y: y - 1, top: y - height + 1 }); a = b; }); return cells.slice(0, -1).map((_, i) => { const x = -w / 2 + (w * cells.slice(0, i + 1).reduce((p, q) => p + q, 0)) / sum; return shape(box(x - 1, y - height, 2, height), "masonry", skin); }); };
  const parts = [roof(-w / 2 - t, -h, w + 2 * t, pitch, { style: roofs, tint: roofTint, courses: !attic }), chimney && roofs === "gable" && stack(w * 0.28, -h, w + 4 * t, pitch, 7), attic && [shape([[-w * 0.36, -h - 1], [0, -h - pitch * 0.8], [w * 0.36, -h - 1]], "cutaway", shade(tint, 0.95))],
    shape(box(-w / 2 - t, -h, w + 2 * t, h), "masonry", skin, "brick"), shape(box(-w / 2, -h, w, h), "cutaway", tint),
    cellar && [shape(box(-w / 2 - t, 0, w + 2 * t, floor + 4), "foundation", "#97a09c", "brick"), shape(opening(-w / 2, 2, w, floor - 2, "vault"), "interior", shade(tint, 0.9))]];
  if (cellar) rooms.push({ name: "cellar", left: -w / 2 + 2, right: w / 2 - 2, y: floor, top: 4 });
  plan.forEach((cells, i) => parts.push(row(cells, -i * floor, floor, String(i)), i && shape(box(-w / 2 - 1, -i * floor - 1, w + 2, 2), "roof", "#6a4a2c")));
  parts.push(line([[-w / 2 - t, 0], [w / 2 + t, 0]], 1.6));
  if (attic) rooms.push({ name: "attic", left: -w * 0.3, right: w * 0.3, y: -h - 1, top: -h - pitch * 0.7 });
  return { parts, rooms };
});
// A three-master sawn open from stem to stern, 330 long. y is the water line: give
// it the sea as a shape drawn before. Her bow is to the right.
const hull = roomy(({ sails = true, canvas = "#f3e8cb", timber = HULL } = {}) => {
  const X = (pts) => pts.map(([x, y]) => [x - 172, y - 316]);
  const L = (pts, w, kind, z) => line(X(pts), w, kind, z), P = (pts, kind, tint, hatch) => shape(X(pts), kind, tint, hatch);
  const out = [...smooth([[24, 226], [27, 262], [34, 300], [43, 344], [58, 384]], 9), ...smooth([[58, 384], [74, 397], [120, 402], [200, 402], [244, 396]], 14), ...smooth([[244, 396], [270, 376], [287, 342], [298, 304], [309, 262], [318, 232]], 9)];
  const inner = [...smooth([[35, 238], [40, 280], [49, 330], [63, 375]], 9), ...smooth([[63, 375], [80, 389], [122, 394], [198, 394], [238, 388]], 14), ...smooth([[238, 388], [260, 370], [277, 338], [288, 300], [298, 256], [300, 246]], 9)];
  const strake = []; let left = 6;
  for (let i = 1; i < out.length; i++) { const l = K.dist(out[i - 1], out[i]); for (; left < l; left += 10) { const f = left / l, [a, b] = [out[i - 1], out[i]], p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; strake.push(p, [p[0] + ((b[1] - a[1]) / l) * 7.4, p[1] - ((b[0] - a[0]) / l) * 7.4], p); } left -= l; }
  const ribs = []; for (let x = 58; x < 284; x += 11) ribs.push([[x, 310], [x, 388 - Math.max(0, 84 - x) * 0.62 - Math.max(0, x - 236) * 1.1]]);
  const set = (pts) => P(pts, "interior", canvas), furled = (x, y, r, k) => [L([[x - r, y], [x + r, y]], 1.6), set(smooth([[x - r + 3, y + 1], [x - r * 0.6, y + 6 * k], [x - r * 0.2, y + 4 * k], [x + r * 0.2, y + 6 * k], [x + r * 0.6, y + 4.4 * k], [x + r - 3, y + 1]], 8))];
  const parts = [
    P([[19, 262], [34, 262], [56, 392], [39, 392]], "roof", shade(timber, 0.85)), P([...out, [300, 238], [238, 246], [236, 262], [102, 262], [100, 232]], "roof", timber), P([...inner, [242, 252], [241, 267], [97, 267], [95, 238]], "cutaway", ROOM),
    L(serpent(ribs), 0.35), [[24, 234, 102, 234, 3.2], [98, 265, 240, 265, 3.4], [236, 248, 306, 238, 3.2], [39, 283, 97, 283, 2.2], [44, 306, 289, 306, 2.8], [97, 236, 97, 306, 2], [60, 400, 246, 400, 2.6]].map(([a, b, c, d, w]) => L([[a, b], [c, d]], w)),
    P([[298, 240], [334, 206], [336, 209], [306, 243]], "roof", PLANK), P(smooth([[312, 246], [322, 240], [326, 231], [320, 228], [321, 235], [314, 238]], 5, true), "masonry", "#c79b5a"),
    L([[24, 225], [100, 225]], 1), L(comb([27, 225], [99, 225], 10, [0, 8]), 0.6), L([[102, 254], [236, 254]], 1), L(comb([105, 254], [233, 254], 17, [0, 8]), 0.6), L([[240, 238], [304, 229]], 1), L(comb([243, 237.6], [299, 229.6], 8, [0, 8.4]), 0.6), L(strake, 1.1),
    [[62, 112, 283, 3.6], [172, 64, 396, 5], [262, 92, 372, 4]].map(([x, a, b, w]) => P([[x - w / 2, b], [x - w / 3, a], [x + w / 3, a], [x + w / 2, b]], "roof", PLANK)),
    sails ? [L([[58, 108], [26, 210]], 1.5), set([[62, 118], [92, 214], [30, 206]]), furled(172, 112, 34, 1), furled(172, 168, 44, 1.2), L([[236, 112], [288, 112]], 1.5), L([[230, 162], [296, 162]], 1.6), set([...smooth([[238, 113], [236, 136], [231, 160]], 12), ...smooth([[294, 160], [292, 136], [286, 113]], 12)]), set([...smooth([[232, 164], [234, 196], [226, 224]], 12), ...smooth([[300, 220], [300, 190], [294, 164]], 12)])]
      : [[62, 130, 26], [172, 112, 34], [172, 168, 44], [262, 112, 26], [262, 162, 33]].map(([x, y, r]) => L([[x - r, y], [x + r, y]], 1.5)),
    L([[24, 226], [62, 116], [172, 66], [262, 94], [334, 208]], 0.45), [-1, 1].map((s) => [L([[172 + s * 26, 262], [172 + s * 6, 100], [172 + s * 33, 262], [172 + s * 6, 100], [172 + s * 40, 262]], 0.45), L(serpent(times(16, (i) => { const t = (i + 1) / 17; return [[172 + s * (6 + 20 * t), 100 + 162 * t], [172 + s * (6 + 34 * t), 100 + 162 * t]]; })), 0.35), L([[262 + s * 16, 242 - s * 2], [262 + s * 3, 110], [262 + s * 22, 242 - s * 2]], 0.35)]),
    P([[160, 84], [158, 72], [186, 72], [184, 84]], "roof", PLANK), L([[157, 72], [187, 72]], 1.4), line([[146 - 172, 305 - 316], [146 - 172, 266 - 316]], 0.9, "shaft"),
  ];
  const room = (name, left, right, top, y) => ({ name, left: left - 172, right: right - 172, top: top - 316, y: y - 316 });
  return { parts, rooms: [room("crow’s nest", 160, 184, 50, 72), room("quarterdeck", 28, 98, 200, 232), room("main deck", 104, 234, 200, 263), room("forecastle", 242, 296, 200, 240), room("cabin", 42, 95, 238, 282), room("store", 48, 95, 284, 304), room("berth deck", 100, 240, 268, 304), room("galley", 242, 284, 252, 304), room("hold", 74, 232, 309, 393)] };
});

module.exports = { house, hut, tower, church, castle, gatehouse, tent, bridge, jetty, cutaway, hull };
